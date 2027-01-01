/**
 * Commercial Multi-Engine Voice Studio (V2.0).
 * Supports Fish Audio (voice clone), MiniMax Speech, ElevenLabs, CosyVoice (DashScope),
 * and $0 default Edge-TTS Pro with fine-grained speed / pitch / pause / emotion tuning.
 * NEVER silently fakes paid engines: when a paid engine's API key is absent,
 * falls back transparently to edge_tts_pro and reports fallback_reason.
 */
import fs from 'node:fs';
import path from 'node:path';
import { synthesizeBranchAudioToCache } from './edgeTts.js';

export const EQ_PRESETS = [
  { id: 'studio_crisp', label: '播客通透', desc: '清晰抓耳，适合快节奏科技锐评（口罩哥/Fireship 风格）' },
  { id: 'podcast_warm', label: '暖声贴耳', desc: '低频温润、削刺耳齿音，像近场麦克风聊天' },
  { id: 'documentary_deep', label: '纪实厚重', desc: '沉稳叙事质感，适合悬念/深度商业拆解' },
  { id: 'raw_clean', label: '纯净原声', desc: '仅做底噪低切与响度标准化，保留原声特点' },
];

export const BGM_PRESETS = [
  { id: 'upbeat_punch', label: '快拆律动', desc: '118 BPM 紧凑鼓点与和弦，适合强钩子快评' },
  { id: 'tech_pulse', label: '极客脉冲', desc: '122 BPM 科技合成琶音，适合实测拆解' },
  { id: 'suspense_pulse', label: '悬念张力', desc: '92 BPM 纪实低频氛围，适合故事反转' },
  { id: 'warm_lofi', label: '暖调 Lo-Fi', desc: '84 BPM 电钢琴轻律动，适合老友种草' },
  { id: 'editorial_ambient', label: '杂志极简', desc: '104 BPM 轻盈克制氛围，适合深度纪实与小红书笔记' },
  { id: 'none', label: '纯人声', desc: '不叠加背景音乐' },
];

export const VOICE_PRESETS = [
  { id: 'zh-CN-YunxiNeural', name: '云希 · 清醒锐评男声', gender: 'male', style: 'sharp', recommended_archetype: 'mask_report' },
  { id: 'zh-CN-YunjianNeural', name: '云健 · 沉稳极客男声', gender: 'male', style: 'geek', recommended_archetype: 'fireship_fast' },
  { id: 'zh-CN-YunyangNeural', name: '云扬 · 纪实播报男声', gender: 'male', style: 'story', recommended_archetype: 'xiaolin_story' },
  { id: 'zh-CN-XiaoxiaoNeural', name: '晓晓 · 自然老友女声', gender: 'female', style: 'warm', recommended_archetype: 'qiuzhi_test' },
  { id: 'zh-CN-XiaoyiNeural', name: '晓伊 · 灵动年轻女声', gender: 'female', style: 'bright', recommended_archetype: 'qiuzhi_test' },
  { id: 'zh-CN-YunzeNeural', name: '云泽 · 低沉解说男声', gender: 'male', style: 'deep', recommended_archetype: 'xiaolin_story' },
];

export function getVoiceEngineStatus() {
  const engines = {
    edge_tts_pro: {
      configured: true,
      cost_tier: 'free',
      supports_clone: false,
      supports_emotion_acting: false,
      label: 'Edge-TTS Pro（$0 免费默认）',
      note: '支持分句语速、音高、真实静音停顿与 EQ 响度控制；不支持演员级微情绪或哭笑叹息。',
      env: '无需密钥',
    },
    fish_audio: {
      configured: Boolean(process.env.FISH_API_KEY),
      cost_tier: 'paid_api',
      supports_clone: true,
      supports_emotion_acting: true,
      label: 'Fish Audio S1（声音克隆性价比首选）',
      note: '上传 10~30 秒干声获取 reference_id，真人情绪极强',
      env: 'FISH_API_KEY',
    },
    minimax: {
      configured: Boolean(process.env.MINIMAX_API_KEY && process.env.MINIMAX_GROUP_ID),
      cost_tier: 'paid_api',
      supports_clone: true,
      supports_emotion_acting: true,
      label: 'MiniMax Speech-02（中文自然度天花板）',
      note: '支持复刻本人声线与细粒度情绪',
      env: 'MINIMAX_API_KEY + MINIMAX_GROUP_ID',
    },
    elevenlabs: {
      configured: Boolean(process.env.ELEVENLABS_API_KEY),
      cost_tier: 'paid_api',
      supports_clone: true,
      supports_emotion_acting: true,
      label: 'ElevenLabs Multilingual v2',
      note: '适合双语/出海与电影级旁白',
      env: 'ELEVENLABS_API_KEY',
    },
    cosyvoice: {
      configured: Boolean(process.env.DASHSCOPE_API_KEY),
      cost_tier: 'paid_api',
      supports_clone: true,
      supports_emotion_acting: true,
      label: '阿里 CosyVoice（阿里云百炼）',
      note: '低延迟中文声音复刻与多情感播报',
      env: 'DASHSCOPE_API_KEY',
    },
  };

  const preferred = Object.entries(engines).find(([id, cfg]) => id !== 'edge_tts_pro' && cfg.configured);
  return {
    active_default: preferred ? preferred[0] : 'edge_tts_pro',
    engines,
    eq_presets: EQ_PRESETS,
    bgm_presets: BGM_PRESETS,
    edge_voices: VOICE_PRESETS,
  };
}

export function getVoiceCapabilities() {
  return getVoiceEngineStatus();
}

function clamp(v, lo, hi, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(lo, Math.min(hi, n));
}

function speedToRatePct(speed, fallbackRate = '+4%') {
  if (speed === undefined || speed === null || speed === '') return fallbackRate;
  const s = clamp(speed, 0.85, 1.30, 1.06);
  const pct = Math.max(-15, Math.min(30, Math.round((s - 1.0) * 100)));
  return pct >= 0 ? `+${pct}%` : `${pct}%`;
}

function pitchHzToFmt(pitchHz, fallbackPitch = '+0Hz') {
  if (pitchHz === undefined || pitchHz === null || pitchHz === '') return fallbackPitch;
  const h = Math.round(clamp(pitchHz, -8, 8, 0));
  return h >= 0 ? `+${h}Hz` : `${h}Hz`;
}

async function synthFishAudio({ text, voiceConfig, outPath }) {
  const body = {
    text,
    format: 'mp3',
    mp3_bitrate: 128,
    prosody: {
      speed: clamp(voiceConfig?.speed, 0.88, 1.22, 1.06),
      volume: 0,
    },
  };
  if (voiceConfig?.clone_voice_id) body.reference_id = String(voiceConfig.clone_voice_id).trim();
  const res = await fetch('https://api.fish.audio/v1/tts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.FISH_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`Fish Audio HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 400) throw new Error('Fish Audio returned empty audio');
  fs.writeFileSync(outPath, buf);
  return buf.length;
}

async function synthMinimax({ text, voiceConfig, outPath }) {
  const groupId = process.env.MINIMAX_GROUP_ID;
  const res = await fetch(`https://api.minimax.chat/v1/t2a_v2?GroupId=${encodeURIComponent(groupId)}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.MINIMAX_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: process.env.MINIMAX_TTS_MODEL || 'speech-02-hd',
      text,
      stream: false,
      voice_setting: {
        voice_id: String(voiceConfig?.clone_voice_id || 'male-qn-jingying').trim(),
        speed: clamp(voiceConfig?.speed, 0.88, 1.22, 1.06),
        vol: 1.0,
        pitch: Math.round(clamp(voiceConfig?.pitch_hz, -6, 6, 0)),
      },
      audio_setting: { sample_rate: 32000, bitrate: 128000, format: 'mp3', channel: 1 },
    }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`MiniMax HTTP ${res.status}`);
  const data = await res.json();
  const hex = data?.data?.audio;
  if (!hex) throw new Error(`MiniMax missing audio payload: ${data?.base_resp?.status_msg || 'unknown'}`);
  const buf = Buffer.from(hex, 'hex');
  fs.writeFileSync(outPath, buf);
  return buf.length;
}

async function synthElevenLabs({ text, voiceConfig, outPath }) {
  const voiceId = String(voiceConfig?.clone_voice_id || process.env.ELEVENLABS_VOICE_ID || '21m00Tcm4TlvDq8ikWAM').trim();
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`, {
    method: 'POST',
    headers: {
      'xi-api-key': process.env.ELEVENLABS_API_KEY,
      'Content-Type': 'application/json',
      Accept: 'audio/mpeg',
    },
    body: JSON.stringify({
      text,
      model_id: process.env.ELEVENLABS_MODEL || 'eleven_multilingual_v2',
      voice_settings: {
        stability: 0.45,
        similarity_boost: 0.82,
        style: clamp(voiceConfig?.emotion_intensity, 0.2, 0.9, 0.55),
        speed: clamp(voiceConfig?.speed, 0.88, 1.22, 1.05),
      },
    }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`ElevenLabs HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 400) throw new Error('ElevenLabs returned empty audio');
  fs.writeFileSync(outPath, buf);
  return buf.length;
}

async function synthCosyVoice({ text, voiceConfig, outPath }) {
  const model = process.env.COSYVOICE_MODEL || 'cosyvoice-v2';
  const voice = String(voiceConfig?.clone_voice_id || 'longxiaochun_v2').trim();
  const res = await fetch('https://dashscope.aliyuncs.com/compatible-mode/v1/audio/speech', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.DASHSCOPE_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      voice,
      input: text,
      response_format: 'mp3',
      speed: clamp(voiceConfig?.speed, 0.88, 1.22, 1.06),
    }),
    signal: AbortSignal.timeout(30000),
  });
  if (!res.ok) throw new Error(`CosyVoice HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.length < 400) throw new Error('CosyVoice returned empty audio');
  fs.writeFileSync(outPath, buf);
  return buf.length;
}

/**
 * Unified commercial voice synthesis entry point.
 * Returns edgeTts.js-compatible result shape + engine telemetry.
 */
export async function synthesizeCommercialVoice({ scenes, voiceConfig = {}, cacheDir, cacheKey, sceneIndexOffset = 0, totalScenesOverride = null }) {
  fs.mkdirSync(cacheDir, { recursive: true });
  const requestedEngine = String(voiceConfig.engine || 'edge_tts_pro').trim();
  const status = getVoiceEngineStatus();
  const joinedText = (scenes || []).map((s) => String(s?.narration || '').trim()).filter(Boolean).join(' ');

  let fallbackReason = '';
  const engineCfg = status.engines[requestedEngine];

  if (requestedEngine !== 'edge_tts_pro' && engineCfg?.configured && joinedText) {
    const fullName = `full_${cacheKey}.mp3`;
    const fullPath = path.join(cacheDir, fullName);
    try {
      let bytes = 0;
      if (requestedEngine === 'fish_audio') bytes = await synthFishAudio({ text: joinedText, voiceConfig, outPath: fullPath });
      else if (requestedEngine === 'minimax') bytes = await synthMinimax({ text: joinedText, voiceConfig, outPath: fullPath });
      else if (requestedEngine === 'elevenlabs') bytes = await synthElevenLabs({ text: joinedText, voiceConfig, outPath: fullPath });
      else if (requestedEngine === 'cosyvoice') bytes = await synthCosyVoice({ text: joinedText, voiceConfig, outPath: fullPath });
      if (bytes > 400) {
        const approxDur = Number((bytes / 16000).toFixed(2));
        return {
          fullFile: fullName,
          hookFile: fullName,
          audio_full_url: `/api/tts-cache/${fullName}`,
          audio_15s_url: `/api/tts-cache/${fullName}`,
          duration_sec: approxDur,
          hook_15s_duration_sec: Math.min(15, approxDur),
          engine_used: requestedEngine,
          engine_requested: requestedEngine,
          fallback_reason: '',
          voiceFallbackNote: '',
          applied_speed_in_tts: true,
          audition_quality_report: {
            engine: requestedEngine,
            voice_id: String(voiceConfig.clone_voice_id || requestedEngine),
            duration_sec: approxDur,
            verdict: '商用声线合成完成',
          },
        };
      }
    } catch (err) {
      fallbackReason = `${requestedEngine} 调用失败（${String(err?.message || err).slice(0, 80)}），已回退 Edge-TTS Pro`;
    }
  } else if (requestedEngine !== 'edge_tts_pro') {
    fallbackReason = `${requestedEngine} 未配置密钥（${engineCfg?.env || ''}），已真实回退 Edge-TTS Pro ($0)`;
  }

  // Default $0 path: Edge-TTS Pro with speed/pitch/pause/emotion fine-tuning
  const effectiveVoice = {
    voice_id: String(voiceConfig.voice_id || 'zh-CN-YunxiNeural'),
    base_rate: speedToRatePct(voiceConfig.speed, voiceConfig.base_rate || '+4%'),
    base_pitch: pitchHzToFmt(voiceConfig.pitch_hz, voiceConfig.base_pitch || '+0Hz'),
    pause_scale: clamp(voiceConfig.pause_scale, 0.60, 1.80, 1.0),
    emotion_intensity: clamp(voiceConfig.emotion_intensity, 0.20, 1.0, 0.55),
  };

  const out = await synthesizeBranchAudioToCache({
    scenes,
    voiceConfig: effectiveVoice,
    cacheDir,
    cacheKey,
    sceneIndexOffset,
    totalScenesOverride,
  });

  return {
    ...out,
    engine_used: 'edge_tts_pro',
    engine_requested: requestedEngine,
    fallback_reason: fallbackReason,
    voiceFallbackNote: fallbackReason,
    applied_speed_in_tts: true,
  };
}
