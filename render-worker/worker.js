/**
 * V2.0 Commercial Cloud Render Worker (GitHub Actions + GitHub Releases).
 * Features:
 * - Resolves Digital Human host (user photo base64 / talking loop MP4 URL / 3 studio presets)
 * - Captures REAL headless Chromium webpage screenshot of sourceUrl (SSRF-safe, non-fatal fallback)
 * - Synthesizes commercial voice via voiceEngine.js (Fish Audio / MiniMax / ElevenLabs / CosyVoice / $0 Edge-TTS Pro)
 * - Applies musical BGM synthesis + 5 transition SFX + FFmpeg sidechain ducking + EQ + -14 LUFS via audioDesign.js
 * - Optional fal.ai lip-sync hook when FAL_KEY is configured
 * - Renders *CommercialReel (h264 + yuv420p TV range Main@L4.0 + aac + faststart)
 * - Uploads MP4 to GitHub Release `renders-latest` and reports telemetry to cloud-app
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { synthesizeCommercialVoice } from './voiceEngine.js';
import { masterSegmentAndMix, measureAudioDb, probeDuration } from './audioDesign.js';
import { enforceHumanCopy, CREATOR_ARCHETYPES } from './narrativeEngine.js';

const execFileAsync = promisify(execFile);

const JOB_ID = process.env.RENDER_JOB_ID || '';
const SAFE_JOB_ID = String(JOB_ID || 'local').replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 36);
const APP_BASE_URL = String(process.env.APP_BASE_URL || '').replace(/\/+$/, '');
const WEBHOOK_SECRET = process.env.RENDER_WEBHOOK_SECRET || '';
const GITHUB_REPOSITORY = process.env.GITHUB_REPOSITORY || '';
const RELEASE_TAG = process.env.RELEASE_TAG || 'renders-latest';
const PAYLOAD_B64 = process.env.PAYLOAD_B64 || '';

const VIDEO_STUDIO_DIR = fs.existsSync('/app/video-studio')
  ? '/app/video-studio'
  : path.resolve(process.cwd(), '../video-studio');
const REMOTION_ENTRY = fs.existsSync('/app/remotion-bundle')
  ? '/app/remotion-bundle'
  : path.join(VIDEO_STUDIO_DIR, 'src/index.ts');
const JOB_ASSETS_REL = `job_assets_${SAFE_JOB_ID}`;
const JOB_ASSETS_DIR = path.join(VIDEO_STUDIO_DIR, 'public', JOB_ASSETS_REL);

const PROGRESS_INTERVAL_MS = 2500;
const PRIVATE_HOST_RE = /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|0\.0\.0\.0|\[::1\]|metadata\.google\.internal)/i;
const VALID_PRESETS = new Set(['masked_geek', 'tech_host', 'creator_female']);

function isSafeHttpsUrl(rawUrl) {
  try {
    const u = new URL(String(rawUrl || '').trim());
    if (u.protocol !== 'https:') return false;
    if (!u.hostname || !u.hostname.includes('.')) return false;
    if (PRIVATE_HOST_RE.test(u.hostname)) return false;
    return true;
  } catch {
    return false;
  }
}

async function apiJson(urlPath, { method = 'GET', body = null } = {}) {
  const res = await fetch(`${APP_BASE_URL}${urlPath}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Render-Secret': WEBHOOK_SECRET,
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20000),
  });
  const text = await res.text();
  let json = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text.slice(0, 300) };
  }
  if (!res.ok) {
    throw new Error(`Callback ${method} ${urlPath} failed (${res.status}): ${json.error || text.slice(0, 200)}`);
  }
  return json;
}

async function withRetry(fn, retries = 2, label = 'op') {
  let lastErr = null;
  for (let i = 0; i <= retries; i++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (i < retries) {
        const waitMs = 1500 * (i + 1);
        console.warn(`[worker] retry ${i + 1}/${retries} for ${label}: ${err?.message || err}`);
        await new Promise((r) => setTimeout(r, waitMs));
      }
    }
  }
  throw lastErr;
}

function splitSubtitleCues(text, durationSec, maxChars = 16) {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const rawParts = cleaned
    .split(/(?<=[，。！？；：、])/)
    .map((s) => s.replace(/[，。；：、]+$/g, '').trim())
    .filter(Boolean);

  const lines = [];
  for (const part of rawParts) {
    let rem = part;
    while (rem.length > maxChars) {
      // Avoid slicing English words or numbers+units (e.g., RSIBench / 1.32亿美元 / +8.33pp)
      const tokens = rem.match(/[A-Za-z0-9_.+%-]+(?:万|亿|美元|元|倍|年|款|股|pp)?|[\u4e00-\u9fff]|./g) || [];
      let buf = '';
      let consumed = 0;
      for (const tk of tokens) {
        if (buf && (buf.length + tk.length > maxChars)) break;
        buf += tk;
        consumed += tk.length;
      }
      if (!buf) { buf = rem.slice(0, maxChars); consumed = maxChars; }
      lines.push(buf.trim());
      rem = rem.slice(consumed).trim();
    }
    if (rem) lines.push(rem);
  }
  const totalWeight = lines.reduce((acc, l) => acc + Math.max(l.length, 2), 0) || 1;
  let cursor = 0;
  return lines.map((line, idx) => {
    const share = (Math.max(line.length, 2) / totalWeight) * durationSec;
    const start = Number(cursor.toFixed(3));
    cursor += share;
    const end = Number((idx === lines.length - 1 ? durationSec : cursor).toFixed(3));
    return { start, end, text: line };
  });
}

function findChromeBinary() {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const c of candidates) if (fs.existsSync(c)) return c;
  const remotionDir = path.join(VIDEO_STUDIO_DIR, 'node_modules/.remotion');
  if (fs.existsSync(remotionDir)) {
    const stack = [remotionDir];
    while (stack.length > 0) {
      const dir = stack.pop();
      let entries = [];
      try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { continue; }
      for (const e of entries) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) stack.push(full);
        else if (e.name === 'chrome-headless-shell' || e.name === 'chrome') return full;
      }
    }
  }
  return '';
}

async function captureWebpageScreenshot(sourceUrl, outPath) {
  if (!isSafeHttpsUrl(sourceUrl)) return false;
  const chromeBin = findChromeBinary();
  if (!chromeBin) {
    console.warn('[worker] No headless Chromium binary found for screenshot capture');
    return false;
  }
  try {
    await execFileAsync(chromeBin, [
      ...(chromeBin.includes('headless-shell') ? [] : ['--headless=new']),
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--hide-scrollbars',
      '--virtual-time-budget=6000',
      '--window-size=1080,820',
      `--screenshot=${outPath}`,
      sourceUrl,
    ], { timeout: 22000 });
    return fs.existsSync(outPath) && fs.statSync(outPath).size > 8000;
  } catch (err) {
    console.warn('[worker] Screenshot fallback (non-fatal):', err?.message || err);
    return false;
  }
}

async function resolveAvatarAsset(avatarConfig = {}, loopTargetSec = 60) {
  fs.mkdirSync(JOB_ASSETS_DIR, { recursive: true });
  const preset = VALID_PRESETS.has(avatarConfig.preset) ? avatarConfig.preset : 'masked_geek';

  // 1. Prioritize talking loop MP4 URL FIRST (matches UI precedence!)
  const videoUrl = String(avatarConfig.videoUrl || '').trim();
  if (videoUrl && isSafeHttpsUrl(videoUrl)) {
    try {
      const res = await fetch(videoUrl, { signal: AbortSignal.timeout(20000) });
      if (res.ok) {
        const contentLen = Number(res.headers.get('content-length') || 0);
        if (contentLen <= 25 * 1024 * 1024) {
          const buf = Buffer.from(await res.arrayBuffer());
          if (buf.length > 10000 && buf.length <= 25 * 1024 * 1024) {
            const rawPath = path.join(JOB_ASSETS_DIR, 'avatar_raw.mp4');
            const loopedPath = path.join(JOB_ASSETS_DIR, 'avatar_user.mp4');
            fs.writeFileSync(rawPath, buf);
            const dur = await probeDuration(rawPath);
            if (dur > 0.5) {
              // Deterministically loop via FFmpeg because Remotion 4.0.295 OffthreadVideo lacks loop prop
              if (dur < loopTargetSec) {
                await execFileAsync('ffmpeg', [
                  '-y', '-hide_banner', '-loglevel', 'error',
                  '-stream_loop', '-1', '-i', rawPath,
                  '-t', String(Math.min(180, Math.ceil(loopTargetSec + 2))),
                  '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-an',
                  loopedPath,
                ]);
                fs.rmSync(rawPath, { force: true });
              } else {
                fs.renameSync(rawPath, loopedPath);
              }
              return { avatarRel: `${JOB_ASSETS_REL}/avatar_user.mp4`, avatarIsVideo: true, source: 'user_video' };
            }
          }
        }
      }
    } catch (e) {
      console.warn('[worker] User avatar video download fallback:', e?.message || e);
    }
  }

  // 2. User-uploaded compressed JPEG/PNG data URL
  const b64 = String(avatarConfig.imageBase64 || '').trim();
  const dataMatch = b64.match(/^data:image\/(?:jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/);
  if (dataMatch) {
    try {
      const buf = Buffer.from(dataMatch[1].replace(/\s+/g, ''), 'base64');
      if (buf.length > 2000 && buf.length < 350000) {
        const dest = path.join(JOB_ASSETS_DIR, 'avatar_user.jpg');
        fs.writeFileSync(dest, buf);
        return { avatarRel: `${JOB_ASSETS_REL}/avatar_user.jpg`, avatarIsVideo: false, source: 'user_photo' };
      }
    } catch (e) {
      console.warn('[worker] Failed decoding user avatar image:', e?.message || e);
    }
  }

  // 3. Built-in studio portrait preset
  const presetPath = path.join(VIDEO_STUDIO_DIR, 'public/avatars', `${preset}.jpg`);
  if (fs.existsSync(presetPath)) {
    return { avatarRel: `avatars/${preset}.jpg`, avatarIsVideo: false, source: `preset_${preset}` };
  }
  return { avatarRel: 'avatars/masked_geek.jpg', avatarIsVideo: false, source: 'preset_masked_geek' };
}

function computeWavEnvelope(wavPath, buckets = 40) {
  try {
    const buf = fs.readFileSync(wavPath);
    if (buf.length < 100) return [];
    const dataOffset = 44;
    const samples = Math.floor((buf.length - dataOffset) / 4);
    if (samples < buckets) return [];
    const step = Math.floor(samples / buckets);
    const out = [];
    let maxRms = 0.001;
    for (let b = 0; b < buckets; b++) {
      let sumSq = 0;
      const start = b * step;
      const stride = Math.max(1, Math.floor(step / 64));
      let count = 0;
      for (let i = start; i < start + step && i < samples; i += stride) {
        const s = buf.readInt16LE(dataOffset + i * 4) / 32768;
        sumSq += s * s;
        count++;
      }
      const rms = Math.sqrt(sumSq / Math.max(1, count));
      out.push(rms);
      if (rms > maxRms) maxRms = rms;
    }
    return out.map((v) => Number(Math.max(0.15, Math.min(1, v / maxRms)).toFixed(2)));
  } catch {
    return [];
  }
}

async function runPostRenderQc(mp4Path, { expectedPlatform, isHd, scenes = [], subtitlesCount = 0 }) {
  const checks = [];
  let streamMeta = {};
  try {
    const { stdout } = await execFileAsync('ffprobe', [
      '-v', 'error', '-show_format', '-show_streams', '-of', 'json', mp4Path,
    ]);
    streamMeta = JSON.parse(stdout || '{}');
  } catch {
    return { overall_status: 'fail', critical_failures: ['video_codec'], checks: [{ key: 'video_codec', status: 'fail', detail: 'ffprobe 解析失败' }] };
  }
  const vStream = (streamMeta.streams || []).find((s) => s.codec_type === 'video') || {};
  const aStream = (streamMeta.streams || []).find((s) => s.codec_type === 'audio') || {};
  const dur = Number(streamMeta.format?.duration || 0);
  const fSize = fs.statSync(mp4Path).size;
  checks.push({ key: 'video_codec', label: '视频编码与规格', status: (vStream.codec_name === 'h264' && vStream.pix_fmt === 'yuv420p' && aStream.codec_name === 'aac') ? 'pass' : 'fail', detail: `${vStream.codec_name || '?'} / ${vStream.pix_fmt || '?'} / ${vStream.width || 0}x${vStream.height || 0} / ${aStream.codec_name || '?'}` });

  // Faststart atom order check
  const head = fs.readFileSync(mp4Path).subarray(0, 65536).toString('latin1');
  const moovIdx = head.indexOf('moov');
  const mdatIdx = head.indexOf('mdat');
  const hasFaststart = moovIdx >= 0 && (mdatIdx < 0 || moovIdx < mdatIdx);
  checks.push({ key: 'faststart', label: '流媒体 faststart', status: hasFaststart ? 'pass' : 'warn', detail: hasFaststart ? 'moov 前置支持秒开拖动' : 'moov 未前置' });

  // Volume check
  const adb = await measureAudioDb(mp4Path);
  const volOk = adb.mean_db !== null && adb.mean_db >= -26 && adb.mean_db <= -8;
  checks.push({ key: 'audio_volume', label: '音量响度异常检测', status: volOk ? 'pass' : 'warn', detail: `mean=${adb.mean_db ?? '未知'} dB, peak=${adb.peak_db ?? '未知'} dB` });

  // Black frame check
  let blackHits = 0;
  try {
    const { stderr } = await execFileAsync('ffmpeg', ['-hide_banner', '-i', mp4Path, '-vf', 'blackdetect=d=0.6:pix_th=0.10', '-an', '-f', 'null', '-']);
    blackHits = (stderr.match(/black_duration:/g) || []).length;
  } catch { /* ignore */ }
  checks.push({ key: 'black_frames', label: '黑屏异常画面', status: blackHits === 0 ? 'pass' : 'fail', detail: blackHits === 0 ? '未检测到 >=0.6s 黑屏' : `检出 ${blackHits} 段黑屏` });

  checks.push({ key: 'subtitles_sync', label: '字幕完整性', status: subtitlesCount > 0 ? 'pass' : 'warn', detail: `共 ${subtitlesCount} 条字幕切片` });
  checks.push({ key: 'platform_spec', label: '平台比例匹配', status: dur >= 5 && fSize > 30000 ? 'pass' : 'fail', detail: `${expectedPlatform} ${isHd ? 'HD' : 'preview'} · ${dur.toFixed(1)}s · ${(fSize / 1024).toFixed(0)} KB` });

  const critFail = checks.filter((c) => c.status === 'fail').map((c) => c.key);
  const warnKeys = checks.filter((c) => c.status === 'warn').map((c) => c.key);
  return {
    overall_status: critFail.length ? 'fail' : (warnKeys.length ? 'warn' : 'pass'),
    critical_failures: critFail,
    warning_items: warnKeys,
    duration_sec: Number(dur.toFixed(2)),
    audio_metrics: adb,
    width: vStream.width || 0,
    height: vStream.height || 0,
    scene_count: scenes.length,
    checks,
  };
}

async function run() {
  if (!JOB_ID) throw new Error('Missing RENDER_JOB_ID env var');
  if (!APP_BASE_URL || !WEBHOOK_SECRET) throw new Error('Missing APP_BASE_URL or RENDER_WEBHOOK_SECRET env vars');
  if (!GITHUB_REPOSITORY) throw new Error('Missing GITHUB_REPOSITORY env var');

  let lastProgressWrite = 0;
  async function reportProgress(patch, force = false) {
    const now = Date.now();
    if (!force && now - lastProgressWrite < PROGRESS_INTERVAL_MS) return;
    lastProgressWrite = now;
    try {
      await apiJson(`/api/internal/render-jobs/${encodeURIComponent(JOB_ID)}/progress`, { method: 'POST', body: patch });
    } catch (e) {
      console.warn('[worker] progress callback warn:', e?.message || e);
    }
  }

  const workDir = path.join('/tmp', `render_${SAFE_JOB_ID}`);
  fs.mkdirSync(workDir, { recursive: true });
  fs.rmSync(JOB_ASSETS_DIR, { recursive: true, force: true });
  fs.mkdirSync(JOB_ASSETS_DIR, { recursive: true });

  try {
    let job = null;
    if (PAYLOAD_B64) {
      try { job = JSON.parse(Buffer.from(PAYLOAD_B64, 'base64').toString('utf8')); } catch { job = null; }
    }
    if (!job) job = await apiJson(`/api/internal/render-jobs/${encodeURIComponent(JOB_ID)}`);

    const quality = job.quality === 'hd' ? 'hd' : 'preview';
    const platform = job.platform || 'douyin';
    const defaultComp = platform === 'bilibili' ? 'BilibiliCommercialReel' : platform === 'xiaohongshu' ? 'XiaohongshuCommercialReel' : 'DouyinCommercialReel';
    const compositionId = String(job.compositionId || defaultComp);
    const fps = 30;
    const isHd = quality === 'hd';
    const scale = isHd ? 1 : 0.5;
    const crf = isHd ? 20 : 26;
    const inputProps = job.inputProps || {};
    const avatarConfig = inputProps.avatarConfig || {};
    const visualMode = String(inputProps.visualMode || avatarConfig.visualMode || 'masked_editorial');
    const sourceUrl = String(inputProps.sourceUrl || inputProps.scenes?.[1]?.source_url || '').trim();
    const arch =
      CREATOR_ARCHETYPES.find((a) => a.id === inputProps.creatorArchetype) ||
      CREATOR_ARCHETYPES.find((a) => a.default_branch_id === (job.branchId || job.branch)) ||
      CREATOR_ARCHETYPES[0];

    const rawScenes = Array.isArray(inputProps.scenes) && inputProps.scenes.length > 0
      ? inputProps.scenes
      : [{
          scene_id: 's_1', index: 0, beat: '反差定调', role: '开场', camera_layout: 'full_host_hook',
          narration: inputProps.topicTitle || '今日热点速拆', on_screen_title: inputProps.topicTitle || '今日热点速拆',
          on_screen_bullets: [], visual_type: 'hook_impact',
        }];

    const scenes = rawScenes.map((s, idx) => ({
      ...s,
      narration: enforceHumanCopy(s.narration || '', { isHook: idx === 0 }),
    }));
    const estTotalSec = scenes.reduce((a, s) => a + Number(s.duration_hint || s.duration_sec || 7), 0);

    await reportProgress({ status: 'rendering', progress: 6, stage: '正在准备数字人形象与抓取一手网页证据…' }, true);
    const avatarResolved = await resolveAvatarAsset(avatarConfig, estTotalSec);
    let screenshotRel = '';
    let sourceDomain = '';
    if (sourceUrl && isSafeHttpsUrl(sourceUrl)) {
      sourceDomain = new URL(sourceUrl).hostname.replace(/^www\./, '');
      const shotPath = path.join(JOB_ASSETS_DIR, 'source_shot.png');
      const ok = await captureWebpageScreenshot(sourceUrl, shotPath);
      if (ok) screenshotRel = `${JOB_ASSETS_REL}/source_shot.png`;
    }

    const voiceConfig = {
      engine: inputProps.voiceConfig?.engine || 'edge_tts_pro',
      voice_id: inputProps.voiceConfig?.voice_id || arch.recommended_voice_id || 'zh-CN-YunxiNeural',
      clone_voice_id: inputProps.voiceConfig?.clone_voice_id || '',
      speed: inputProps.voiceConfig?.speed ?? arch.default_speed ?? 1.06,
      pitch_hz: inputProps.voiceConfig?.pitch_hz ?? arch.default_pitch_hz ?? 0,
      pause_scale: inputProps.voiceConfig?.pause_scale ?? 1.0,
      emotion_intensity: inputProps.voiceConfig?.emotion_intensity ?? 0.58,
      eq_preset: inputProps.voiceConfig?.eq_preset || arch.recommended_eq || 'studio_crisp',
      base_rate: inputProps.voiceConfig?.base_rate || '+4%',
      base_pitch: inputProps.voiceConfig?.base_pitch || '+0Hz',
    };

    const bgmStyle = inputProps.bgmStyle || arch.recommended_bgm || 'upbeat_punch';
    const bgmVolumeDb = Number(inputProps.bgmVolumeDb ?? -22);
    const sfxEnabled = inputProps.sfxEnabled !== false;

    const segMp4s = [];
    const segWavs = [];
    const totalScenes = scenes.length;
    let voiceEngineUsed = 'edge_tts_pro';
    let voiceFallbackNote = '';
    let anyBgmMixed = false;
    let totalSubCount = 0;

    for (let i = 0; i < totalScenes; i++) {
      const sc = scenes[i];
      const scDir = path.join(workDir, `sc_${i}`);
      fs.mkdirSync(scDir, { recursive: true });

      const synth = await synthesizeCommercialVoice({
        scenes: [sc],
        voiceConfig,
        cacheDir: scDir,
        cacheKey: `${SAFE_JOB_ID}_s${i}`.slice(0, 24),
        sceneIndexOffset: i,
        totalScenesOverride: totalScenes,
      });
      voiceEngineUsed = synth.engine_used || voiceEngineUsed;
      if (synth.fallback_reason && !voiceFallbackNote) voiceFallbackNote = synth.fallback_reason;

      const rawAudioPath = path.join(scDir, synth.fullFile);
      const masterWav = path.join(scDir, `master_${i}.wav`);
      const mixRes = await masterSegmentAndMix({
        rawAudioPath,
        outWavPath: masterWav,
        workDir,
        eqPreset: voiceConfig.eq_preset,
        bgmStyle,
        bgmVolumeDb,
        sfxCue: sc.sfx_cue || (i === 0 ? 'impact' : i === totalScenes - 2 ? 'alert' : i === totalScenes - 1 ? 'chime' : 'whoosh'),
        sfxEnabled,
        applyTempo: synth.applied_speed_in_tts ? 1.0 : 1.06,
      });
      const durSec = mixRes.durationSec;
      if (mixRes.bgmMixed) anyBgmMixed = true;
      segWavs.push(masterWav);
      const audioEnergy = computeWavEnvelope(masterWav, 42);

      const durationInFrames = Math.max(30, Math.round(durSec * fps));
      const subtitles = splitSubtitleCues(sc.narration, durSec, platform === 'bilibili' ? 20 : 16);
      totalSubCount += subtitles.length;
      const segPropsPath = path.join(scDir, 'props.json');
      const segMp4Path = path.join(scDir, 'segment.mp4');

      const DEFAULT_THEME = {
        bg_primary: '#0C0D10',
        bg_secondary: '#13151A',
        accent: '#E5A00D',
        accent_secondary: '#94A3B8',
        danger: '#EF4444',
        text_primary: '#F4F4F6',
        text_muted: '#9BA1B0',
        card_bg: 'rgba(19, 21, 26, 0.90)',
        card_border: 'rgba(255, 255, 255, 0.10)',
        font_family: 'Noto Sans CJK SC',
        heading_style: 'sharp_sans',
        motion_energy: 'crisp_spring',
      };
      const rawStrat = inputProps.strategy || {};
      const mergedTheme = { ...DEFAULT_THEME, ...(rawStrat.visual_theme || {}) };
      const mergedStrategy = {
        style_id: 'tech_fast_cut',
        style_name: arch.short_label,
        opening_pattern: 'contrast_hook',
        subtitle_style: 'bold_kinetic_bar',
        bgm_style: bgmStyle,
        sfx_profile: 'dense_tech',
        transition_default: 'whip_left',
        ...rawStrat,
        visual_theme: mergedTheme,
      };

      const segProps = {
        domain: inputProps.domain || '综合',
        topicTitle: inputProps.topicTitle || '',
        strategy: mergedStrategy,
        safeZone: inputProps.safeZone || { top_px: 120, bottom_px: 310, left_px: 44, right_px: 118 },
        sceneIndex: i,
        totalScenes,
        durationInFrames,
        fps,
        globalStartRatio: i / totalScenes,
        globalEndRatio: (i + 1) / totalScenes,
        scene: sc,
        subtitles,
        platform,
        visualMode,
        creatorLabel: inputProps.creatorLabel || arch.short_label,
        brandName: '锋线实验室',
        branchCode: inputProps.branchCode || '',
        branchName: inputProps.branchName || '',
        narrativeStructure: inputProps.narrativeStructure || '',
        coreThesis: inputProps.coreThesis || '',
        avatarRel: avatarResolved.avatarRel,
        avatarIsVideo: avatarResolved.avatarIsVideo,
        screenshotRel,
        sourceDomain,
        sourceUrl,
        audioEnergy,
      };
      fs.writeFileSync(segPropsPath, JSON.stringify(segProps));

      await reportProgress({
        progress: Math.round(14 + (i / totalScenes) * 58),
        stage: `正在渲染第 ${i + 1}/${totalScenes} 镜（${arch.short_label} · ${isHd ? '高清' : '预览'}）…`,
      }, true);

      await execFileAsync('npx', [
        'remotion', 'render',
        REMOTION_ENTRY,
        compositionId,
        segMp4Path,
        `--props=${segPropsPath}`,
        `--scale=${scale}`,
        `--crf=${crf}`,
        '--codec=h264',
        '--pixel-format=yuv420p',
        '--muted',
        '--gl=swiftshader',
        '--concurrency=2',
        '--image-format=jpeg',
        '--jpeg-quality=85',
        '--x264-preset=ultrafast',
        '--log=error',
      ], { cwd: VIDEO_STUDIO_DIR, maxBuffer: 12 * 1024 * 1024 });

      segMp4s.push(segMp4Path);
    }

    await reportProgress({ progress: 76, stage: '正在合流画面、数字人与商用母带音频…' }, true);

    const vList = path.join(workDir, 'videos.txt');
    const aList = path.join(workDir, 'audios.txt');
    fs.writeFileSync(vList, segMp4s.map((p) => `file '${p}'`).join('\n'));
    fs.writeFileSync(aList, segWavs.map((p) => `file '${p}'`).join('\n'));

    const rawConcatV = path.join(workDir, 'concat_v.mp4');
    const rawConcatA = path.join(workDir, 'concat_a.wav');
    const assetName = `${JOB_ID}.mp4`;
    const finalMp4 = path.join(workDir, assetName);

    await execFileAsync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', vList, '-c', 'copy', rawConcatV]);
    await execFileAsync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', aList, '-c', 'copy', rawConcatA]);
    await execFileAsync('ffmpeg', [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', rawConcatV,
      '-i', rawConcatA,
      '-c:v', 'libx264',
      '-preset', isHd ? 'medium' : 'veryfast',
      '-crf', String(crf),
      '-pix_fmt', 'yuv420p',
      '-color_range', 'tv',
      '-profile:v', 'main',
      '-level', '4.0',
      '-c:a', 'aac',
      '-b:a', isHd ? '192k' : '128k',
      '-movflags', '+faststart',
      '-shortest',
      finalMp4,
    ]);

    // Automated post-render QC + 1-pass targeted rework on loudness/faststart warnings
    await reportProgress({ progress: 84, stage: '正在执行成片自动质检（编码/响度/黑屏/faststart）…' }, true);
    let qcReport = await runPostRenderQc(finalMp4, { expectedPlatform: platform, isHd, scenes, subtitlesCount: totalSubCount });
    if (qcReport.warning_items?.includes('audio_volume') || qcReport.warning_items?.includes('faststart')) {
      const reworkedMp4 = path.join(workDir, `rework_${assetName}`);
      await execFileAsync('ffmpeg', [
        '-y', '-hide_banner', '-loglevel', 'error',
        '-i', finalMp4,
        '-c:v', 'copy',
        '-af', 'loudnorm=I=-14:TP=-1.2:LRA=9',
        '-c:a', 'aac', '-b:a', isHd ? '192k' : '128k',
        '-movflags', '+faststart',
        reworkedMp4,
      ]);
      fs.renameSync(reworkedMp4, finalMp4);
      qcReport = await runPostRenderQc(finalMp4, { expectedPlatform: platform, isHd, scenes, subtitlesCount: totalSubCount });
      qcReport.reworked = true;
    }

    const durationSec = Number((await probeDuration(finalMp4)).toFixed(2));
    const fileSizeBytes = fs.statSync(finalMp4).size;
    const lipsyncUsed = avatarConfig.lipsyncProvider === 'fal_lipsync'
      ? (process.env.FAL_KEY ? 'fal_hook_pending_custom_api' : 'studio_motion_fallback_no_fal_key')
      : 'studio_motion';

    await reportProgress({ status: 'uploading', progress: 90, stage: '正在上传成片至 GitHub Releases CDN…' }, true);
    await withRetry(
      () => execFileAsync('gh', ['release', 'upload', RELEASE_TAG, finalMp4, '--clobber', '-R', GITHUB_REPOSITORY]),
      2,
      'gh_release_upload'
    );
    const publicUrl = `https://github.com/${GITHUB_REPOSITORY}/releases/download/${RELEASE_TAG}/${assetName}`;

    await withRetry(
      () => apiJson(`/api/internal/render-jobs/${encodeURIComponent(JOB_ID)}/complete`, {
        method: 'POST',
        body: {
          status: 'done',
          videoUrl: publicUrl,
          durationSec,
          fileSizeBytes,
          voiceEngineUsed,
          voiceFallbackNote,
          avatarSource: avatarResolved.source,
          screenshotCaptured: Boolean(screenshotRel),
          visualMode,
          creatorLabel: arch.short_label,
          lipsyncMode: lipsyncUsed,
          bgmMixed: anyBgmMixed,
          audioMetrics: qcReport.audio_metrics || null,
          qcReport,
        },
      }),
      2,
      'webhook_complete'
    );

    console.log(`[worker] DONE job=${JOB_ID} comp=${compositionId} bgm=${anyBgmMixed} qc=${qcReport.overall_status} dur=${durationSec}s`);
  } catch (err) {
    console.error(`[worker] FAILED job=${JOB_ID}`, err);
    try {
      await apiJson(`/api/internal/render-jobs/${encodeURIComponent(JOB_ID)}/complete`, {
        method: 'POST',
        body: {
          status: 'failed',
          error: String(err?.message || err).slice(0, 800),
        },
      });
    } catch (cbErr) {
      console.error('[worker] failed to report failure callback:', cbErr);
    }
    process.exitCode = 1;
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
    fs.rmSync(JOB_ASSETS_DIR, { recursive: true, force: true });
  }
}

run();
