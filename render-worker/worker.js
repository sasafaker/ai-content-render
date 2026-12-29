/**
 * Zero-Cost Cloud Render Worker (GitHub Actions + GitHub Releases).
 * Fetches job details from cloud-app internal API (X-Render-Secret),
 * synthesizes Edge-TTS locally into /tmp, applies FFmpeg de-AI mastering,
 * renders Remotion (h264 + aac + yuv420p + faststart), uploads MP4 to
 * GitHub Release `renders-latest`, and calls back cloud-app.
 *
 * Zero GCP Service Account keys required inside GitHub Actions!
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { synthesizeBranchAudioToCache } from './edgeTts.js';
import { enforceHumanCopy } from './narrativeEngine.js';

const execFileAsync = promisify(execFile);

const JOB_ID = process.env.RENDER_JOB_ID || '';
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

const PROGRESS_INTERVAL_MS = 2500;

async function apiJson(urlPath, { method = 'GET', body = null } = {}) {
  const res = await fetch(`${APP_BASE_URL}${urlPath}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Render-Secret': WEBHOOK_SECRET,
    },
    body: body ? JSON.stringify(body) : undefined,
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

function splitSubtitleCues(text, durationSec, maxChars = 12) {
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const rawParts = cleaned
    .split(/(?<=[，。！？；：、])|\s+/)
    .map((s) => s.replace(/[，。；：、]+$/g, '').trim())
    .filter(Boolean);

  const lines = [];
  for (const part of rawParts) {
    if (part.length <= maxChars) {
      lines.push(part);
    } else {
      for (let i = 0; i < part.length; i += maxChars) {
        const chunk = part.slice(i, i + maxChars).trim();
        if (chunk) lines.push(chunk);
      }
    }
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

async function probeDuration(mediaPath) {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v', 'error',
    '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1',
    mediaPath,
  ]);
  const val = parseFloat(stdout.trim());
  return Number.isFinite(val) && val > 0 ? val : 0;
}

/**
 * De-AI FFmpeg Audio Mastering:
 * - Compresses dead silence gaps to ~150ms natural breathing room
 * - Micro-tunes speaking speed to 1.07x (1.06x~1.12x Douyin blogger pace)
 * - Adds gentle warm EQ (boosts 180Hz warmth, presence at 3.2kHz, tames harsh 7.2kHz+)
 * - Blends a subtle -26dB ambient synth bed so voiceover never sounds sterile
 * - Normalizes final loudness to -15 LUFS
 */
async function masterVoiceoverAudio({ rawMp3Path, outWavPath, tempo = 1.07, bgmStyle = 'tech_pulse' }) {
  const safeTempo = Math.max(1.06, Math.min(1.12, Number(tempo) || 1.07));
  const rawDur = Math.max(2, (await probeDuration(rawMp3Path)) / safeTempo + 1.0);
  const voiceFilter = [
    'silenceremove=start_periods=1:start_silence=0.08:start_threshold=-42dB',
    'silenceremove=stop_periods=-1:stop_duration=0.22:stop_threshold=-42dB:stop_silence=0.15',
    `atempo=${safeTempo.toFixed(2)}`,
    'highpass=f=75',
    'equalizer=f=180:t=q:w=1.2:g=2.2',
    'equalizer=f=3200:t=q:w=1.5:g=1.4',
    'highshelf=f=7200:g=-2.0',
    'acompressor=threshold=-20dB:ratio=2.4:attack=12:release=140',
  ].join(',');

  if (bgmStyle === 'none') {
    await execFileAsync('ffmpeg', [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', rawMp3Path,
      '-af', `${voiceFilter},loudnorm=I=-15:TP=-1.5:LRA=11`,
      '-ar', '48000', '-ac', '2',
      outWavPath,
    ]);
    return await probeDuration(outWavPath);
  }

  const baseHz = bgmStyle === 'suspense_pulse' ? 110 : bgmStyle === 'warm_lofi' ? 164.81 : 130.81;
  const filterComplex = [
    `[0:a]${voiceFilter}[vo]`,
    `[1:a]volume=-26dB,afade=t=in:st=0:d=0.6,afade=t=out:st=${Math.max(0.5, rawDur - 1.2).toFixed(2)}:d=1.2[bg]`,
    '[vo][bg]amix=inputs=2:duration=first:dropout_transition=2,loudnorm=I=-15:TP=-1.5:LRA=11[out]',
  ].join(';');

  await execFileAsync('ffmpeg', [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-i', rawMp3Path,
    '-f', 'lavfi', '-t', rawDur.toFixed(2),
    '-i', `sine=frequency=${baseHz}:sample_rate=48000,lowpass=f=420`,
    '-filter_complex', filterComplex,
    '-map', '[out]',
    '-ar', '48000', '-ac', '2',
    outWavPath,
  ]).catch(async () => {
    await execFileAsync('ffmpeg', [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', rawMp3Path,
      '-af', `${voiceFilter},loudnorm=I=-15:TP=-1.5:LRA=11`,
      '-ar', '48000', '-ac', '2',
      outWavPath,
    ]);
  });
  return await probeDuration(outWavPath);
}

async function run() {
  if (!JOB_ID) throw new Error('Missing RENDER_JOB_ID env var');
  if (!APP_BASE_URL || !WEBHOOK_SECRET) {
    throw new Error('Missing APP_BASE_URL or RENDER_WEBHOOK_SECRET env vars');
  }
  if (!GITHUB_REPOSITORY) {
    throw new Error('Missing GITHUB_REPOSITORY env var');
  }

  let lastProgressWrite = 0;
  async function reportProgress(patch, force = false) {
    const now = Date.now();
    if (!force && now - lastProgressWrite < PROGRESS_INTERVAL_MS) return;
    lastProgressWrite = now;
    try {
      await apiJson(`/api/internal/render-jobs/${encodeURIComponent(JOB_ID)}/progress`, {
        method: 'POST',
        body: patch,
      });
    } catch (e) {
      console.warn('[worker] progress callback warn:', e?.message || e);
    }
  }

  const workDir = path.join('/tmp', `render_${JOB_ID}`);
  fs.mkdirSync(workDir, { recursive: true });

  try {
    let job = null;
    if (PAYLOAD_B64) {
      try {
        job = JSON.parse(Buffer.from(PAYLOAD_B64, 'base64').toString('utf8'));
      } catch {
        job = null;
      }
    }
    if (!job) {
      job = await apiJson(`/api/internal/render-jobs/${encodeURIComponent(JOB_ID)}`);
    }

    const quality = job.quality === 'hd' ? 'hd' : 'preview';
    const compositionId = String(job.compositionId || 'DouyinSceneSegment');
    const fps = 30;
    const isHd = quality === 'hd';
    const scale = isHd ? 1 : 0.5;
    const crf = isHd ? 20 : 28;
    const inputProps = job.inputProps || {};

    await reportProgress({
      status: 'rendering',
      progress: 8,
      stage: 'GitHub Actions 已启动，正在合成去 AI 味真人配音…',
    }, true);

    const rawScenes = Array.isArray(inputProps.scenes) && inputProps.scenes.length > 0
      ? inputProps.scenes
      : [{
          scene_id: 's_1',
          index: 0,
          role: '开场',
          narration: inputProps.topicTitle || '今日热点速拆',
          on_screen_title: inputProps.topicTitle || '今日热点速拆',
          on_screen_bullets: [],
          visual_type: 'hook_impact',
        }];

    // Copy-layer de-AI enforcement (max 1 transition per sentence, zero stacking!)
    const scenes = rawScenes.map((s, idx) => ({
      ...s,
      narration: enforceHumanCopy(s.narration || '', { isHook: idx === 0 }),
    }));

    const voiceConfig = inputProps.voiceConfig || {
      voice_id: 'zh-CN-YunxiNeural',
      base_rate: '+4%',
      base_pitch: '+0Hz',
      pause_scale: 0.92,
      emotion_intensity: 0.6,
    };

    const segMp4s = [];
    const segWavs = [];
    const totalScenes = scenes.length;

    for (let i = 0; i < totalScenes; i++) {
      const sc = scenes[i];
      const scDir = path.join(workDir, `sc_${i}`);
      fs.mkdirSync(scDir, { recursive: true });

      const synth = await synthesizeBranchAudioToCache({
        scenes: [sc],
        voiceConfig,
        cacheDir: scDir,
        cacheKey: `${JOB_ID}_s${i}`.replace(/[^a-zA-Z0-9_]/g, '').slice(0, 20),
      });
      const rawMp3 = path.join(scDir, synth.fullFile);
      const masterWav = path.join(scDir, `master_${i}.wav`);
      const durSec = await masterVoiceoverAudio({
        rawMp3Path: rawMp3,
        outWavPath: masterWav,
        tempo: 1.07,
        bgmStyle: inputProps.bgmStyle || 'tech_pulse',
      });
      segWavs.push(masterWav);

      const durationInFrames = Math.max(30, Math.round(durSec * fps));
      const subtitles = splitSubtitleCues(sc.narration, durSec, 12);
      const segPropsPath = path.join(scDir, 'props.json');
      const segMp4Path = path.join(scDir, 'segment.mp4');

      const DEFAULT_THEME = {
        bg_primary: '#0A0E14',
        bg_secondary: '#111927',
        accent: '#F59E0B',
        accent_secondary: '#38BDF8',
        danger: '#EF4444',
        text_primary: '#F8FAFC',
        text_muted: '#94A3B8',
        card_bg: 'rgba(17, 25, 39, 0.88)',
        card_border: 'rgba(245, 158, 11, 0.35)',
        font_family: 'Noto Sans CJK SC',
        heading_style: 'sharp_sans',
        motion_energy: 'crisp_spring',
      };
      const rawStrat = inputProps.strategy || {};
      const mergedTheme = {
        ...DEFAULT_THEME,
        ...(rawStrat.visual_theme || {}),
      };
      const mergedStrategy = {
        style_id: 'tech_fast_cut',
        style_name: '锋线实验室',
        opening_pattern: 'contrast_hook',
        subtitle_style: 'bold_kinetic_bar',
        bgm_style: inputProps.bgmStyle || 'tech_pulse',
        sfx_profile: 'dense_tech',
        transition_default: 'whip_left',
        ...rawStrat,
        visual_theme: mergedTheme,
      };
      const segProps = {
        domain: inputProps.domain || '科技/AI',
        topicTitle: inputProps.topicTitle || '',
        strategy: mergedStrategy,
        safeZone: inputProps.safeZone || { top_px: 150, bottom_px: 360, left_px: 48, right_px: 140 },
        sceneIndex: i,
        totalScenes,
        durationInFrames,
        fps,
        globalStartRatio: i / totalScenes,
        globalEndRatio: (i + 1) / totalScenes,
        scene: sc,
        subtitles,
      };
      fs.writeFileSync(segPropsPath, JSON.stringify(segProps));

      await reportProgress({
        progress: Math.round(14 + (i / totalScenes) * 60),
        stage: `正在渲染第 ${i + 1}/${totalScenes} 镜（${isHd ? '1080×1920 高清' : '540×960 预览'}）…`,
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
        '--concurrency=2',
        '--log=error',
      ], { cwd: VIDEO_STUDIO_DIR, maxBuffer: 10 * 1024 * 1024 });

      segMp4s.push(segMp4Path);
    }

    await reportProgress({ progress: 78, stage: '正在合流画面与母带音频（H.264 + AAC + faststart）…' }, true);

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

    const durationSec = Number((await probeDuration(finalMp4)).toFixed(2));
    const fileSizeBytes = fs.statSync(finalMp4).size;

    await reportProgress({ status: 'uploading', progress: 90, stage: '正在上传成片至 GitHub Releases CDN…' }, true);

    // Upload MP4 attachment to GitHub Releases (`renders-latest`)
    await execFileAsync('gh', ['release', 'upload', RELEASE_TAG, finalMp4, '--clobber', '-R', GITHUB_REPOSITORY]);
    const publicUrl = `https://github.com/${GITHUB_REPOSITORY}/releases/download/${RELEASE_TAG}/${assetName}`;

    await apiJson(`/api/internal/render-jobs/${encodeURIComponent(JOB_ID)}/complete`, {
      method: 'POST',
      body: {
        status: 'done',
        videoUrl: publicUrl,
        durationSec,
        fileSizeBytes,
      },
    });

    console.log(`[worker] DONE job=${JOB_ID} quality=${quality} dur=${durationSec}s url=${publicUrl}`);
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
  }
}

run();
