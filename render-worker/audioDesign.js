/**
 * Pure Node.js Musical BGM Synthesizer, SFX Generator & FFmpeg Commercial Audio Mastering (V2.0).
 * Replaces flat 130Hz sine wave hum with real 16-bit 48kHz stereo PCM musical beds
 * (chord progressions + sub bass + warm Rhodes/plucks + soft rhythm) + 5 transition SFX WAVs,
 * sidechain-ducked under EQ-polished voiceover and normalized to -14 LUFS.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);
const SAMPLE_RATE = 48000;

function writeWavStereo(filePath, left, right) {
  const n = left.length;
  const dataBytes = n * 4;
  const buf = Buffer.alloc(44 + dataBytes);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + dataBytes, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20); // PCM
  buf.writeUInt16LE(2, 22); // stereo
  buf.writeUInt32LE(SAMPLE_RATE, 24);
  buf.writeUInt32LE(SAMPLE_RATE * 4, 28);
  buf.writeUInt16LE(4, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(dataBytes, 40);

  let off = 44;
  for (let i = 0; i < n; i++) {
    const l = Math.max(-0.98, Math.min(0.98, left[i]));
    const r = Math.max(-0.98, Math.min(0.98, right[i]));
    buf.writeInt16LE(Math.round(l * 32767), off);
    buf.writeInt16LE(Math.round(r * 32767), off + 2);
    off += 4;
  }
  fs.writeFileSync(filePath, buf);
}

function midiToHz(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

// Deterministic pseudo-noise generator for soft percussion / filtered whooshes
function makeRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return (s / 0xffffffff) * 2 - 1;
  };
}

export function generateBgmLoopWav(style, outPath, durationSec = 16) {
  const n = Math.max(SAMPLE_RATE * 4, Math.round(SAMPLE_RATE * durationSec));
  const left = new Float32Array(n);
  const right = new Float32Array(n);
  const rng = makeRng(style.length * 997 + 1337);

  const configs = {
    upbeat_punch: {
      bpm: 118,
      chords: [
        [54, 57, 61, 64], // F#m7
        [50, 54, 57, 61], // Dmaj7
        [57, 61, 64, 68], // Amaj7
        [52, 56, 59, 62], // E7
      ],
      bass: [42, 38, 45, 40],
      kick: true,
      arp: true,
      warmPad: false,
      hatLevel: 0.045,
    },
    tech_pulse: {
      bpm: 122,
      chords: [
        [50, 53, 57, 60], // Dm7
        [46, 50, 53, 57], // Bbmaj7
        [53, 57, 60, 64], // Fmaj7
        [48, 52, 55, 59], // Cmaj7
      ],
      bass: [38, 34, 41, 36],
      kick: true,
      arp: true,
      warmPad: true,
      hatLevel: 0.04,
    },
    suspense_pulse: {
      bpm: 92,
      chords: [
        [48, 51, 55, 58], // Cm7
        [44, 48, 51, 55], // Abmaj7
        [41, 44, 48, 51], // Fm7
        [43, 47, 50, 53], // G7
      ],
      bass: [36, 32, 29, 31],
      kick: false,
      arp: false,
      warmPad: true,
      hatLevel: 0.025,
    },
    warm_lofi: {
      bpm: 84,
      chords: [
        [60, 64, 67, 71], // Cmaj7
        [57, 60, 64, 67], // Am7
        [53, 57, 60, 64], // Fmaj7
        [55, 59, 62, 64], // G6
      ],
      bass: [36, 33, 29, 31],
      kick: true,
      arp: false,
      warmPad: true,
      hatLevel: 0.022,
    },
  };

  const cfg = configs[style] || configs.tech_pulse;
  const beatSec = 60 / cfg.bpm;
  const barSec = beatSec * 4;
  const totalBars = cfg.chords.length;

  let lpL = 0;
  let lpR = 0;
  let hatHp = 0;
  let prevNoise = 0;

  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const barIdx = Math.floor(t / barSec) % totalBars;
    const barPos = t % barSec;
    const beatPos = t % beatSec;
    const stepIdx = Math.floor(t / (beatSec / 2)) % 8;
    const stepPos = t % (beatSec / 2);

    const chord = cfg.chords[barIdx];
    const bassHz = midiToHz(cfg.bass[barIdx]);

    // Soft electric-piano / pad chord body with subtle stereo detune
    let padL = 0;
    let padR = 0;
    const padEnv = Math.min(1, barPos / 0.14) * (0.68 + 0.32 * Math.exp(-barPos * 0.65));
    for (let k = 0; k < chord.length; k++) {
      const f = midiToHz(chord[k]);
      const detune = (k % 2 === 0 ? -0.35 : 0.35);
      const toneL = Math.sin(2 * Math.PI * (f + detune) * t) + 0.18 * Math.sin(4 * Math.PI * f * t);
      const toneR = Math.sin(2 * Math.PI * (f - detune) * t) + 0.18 * Math.sin(4 * Math.PI * f * t);
      const gain = cfg.warmPad ? 0.068 : 0.048;
      padL += toneL * gain * padEnv;
      padR += toneR * gain * padEnv;
    }

    // Warm sub bass pulsing gently on eighth/quarter notes
    const bassEnv = Math.exp(-beatPos * (cfg.kick ? 3.2 : 1.3)) * 0.22;
    const bassSig = (Math.sin(2 * Math.PI * bassHz * t) + 0.2 * Math.sin(4 * Math.PI * bassHz * t)) * bassEnv;

    // Gentle arpeggio pluck for upbeat/tech moods
    let arpL = 0;
    let arpR = 0;
    if (cfg.arp) {
      const noteMidi = chord[stepIdx % chord.length] + (stepIdx >= 4 ? 12 : 0);
      const arpHz = midiToHz(noteMidi);
      const env = Math.exp(-stepPos * 10.5) * 0.095;
      const pluck = Math.sin(2 * Math.PI * arpHz * t) + 0.3 * Math.sin(4 * Math.PI * arpHz * t) * Math.exp(-stepPos * 16);
      const pan = stepIdx % 2 === 0 ? 0.72 : 0.35;
      arpL = pluck * env * pan;
      arpR = pluck * env * (1.07 - pan);
    }

    // Soft punchy kick on beats 0 & 2 (and subtle syncopation)
    let kickSig = 0;
    if (cfg.kick) {
      const isKick = Math.floor(t / beatSec) % 2 === 0 || (style === 'upbeat_punch' && Math.floor(t / (beatSec / 2)) % 8 === 6);
      if (isKick) {
        const kt = style === 'upbeat_punch' ? stepPos : beatPos;
        if (kt < 0.16) {
          const kf = 115 * Math.exp(-kt * 26) + 46;
          kickSig = Math.sin(2 * Math.PI * kf * kt) * Math.exp(-kt * 16) * 0.34;
        }
      }
    } else if (barIdx >= 0 && Math.floor(t / (beatSec / 2)) % 2 === 1 && stepPos < 0.04) {
      // Subtle documentary clock-tick pulse
      kickSig = Math.sin(2 * Math.PI * 190 * stepPos) * Math.exp(-stepPos * 85) * 0.05;
    }

    // Soft filtered shaker / hi-hat on off-beats
    const noise = rng();
    hatHp = noise - prevNoise * 0.85;
    prevNoise = noise;
    const hatEnv = (stepIdx % 2 === 1 ? 1.0 : 0.35) * Math.exp(-stepPos * 38) * cfg.hatLevel;
    const hatSig = hatHp * hatEnv;

    const rawL = padL + bassSig + arpL + kickSig + hatSig * 0.8;
    const rawR = padR + bassSig + arpR + kickSig + hatSig * 1.1;

    // Gentle one-pole lowpass so bed stays velvety underneath voiceover
    const alpha = cfg.warmPad ? 0.19 : 0.28;
    lpL += alpha * (rawL - lpL);
    lpR += alpha * (rawR - lpR);
    left[i] = lpL;
    right[i] = lpR;
  }

  // Smooth loop boundary cross-fade (100ms)
  const fade = Math.min(4800, Math.floor(n / 8));
  for (let i = 0; i < fade; i++) {
    const g = i / fade;
    left[i] *= g;
    right[i] *= g;
    left[n - 1 - i] *= g;
    right[n - 1 - i] *= g;
  }

  writeWavStereo(outPath, left, right);
  return outPath;
}

export function generateSfxWav(cue, outPath) {
  const rng = makeRng(cue.length * 733 + 91);
  let dur = 0.38;
  if (cue === 'impact') dur = 0.65;
  else if (cue === 'whoosh') dur = 0.42;
  else if (cue === 'chime') dur = 0.72;
  else if (cue === 'alert') dur = 0.46;
  else dur = 0.18; // pop

  const n = Math.round(SAMPLE_RATE * dur);
  const left = new Float32Array(n);
  const right = new Float32Array(n);

  let lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const p = t / dur;
    let l = 0;
    let r = 0;

    if (cue === 'impact') {
      const f = 140 * Math.exp(-t * 14) + 38;
      const body = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 6.5) * 0.65;
      const crack = rng() * Math.exp(-t * 48) * 0.25;
      l = body + crack;
      r = body + crack * 0.9;
    } else if (cue === 'whoosh') {
      const env = Math.sin(Math.PI * p) ** 1.6 * 0.34;
      const cutoff = 0.04 + 0.32 * Math.sin(Math.PI * p);
      lp += cutoff * (rng() - lp);
      l = lp * env * (1.2 - p * 0.6);
      r = lp * env * (0.6 + p * 0.6);
    } else if (cue === 'pop') {
      const f = 320 + 680 * Math.exp(-t * 36);
      const sig = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 28) * 0.42;
      l = sig;
      r = sig;
    } else if (cue === 'alert') {
      const t1 = Math.sin(2 * Math.PI * 660 * t) * Math.exp(-t * 12) * (t < 0.14 ? 0.34 : 0.08);
      const t2 = t > 0.11 ? Math.sin(2 * Math.PI * 880 * (t - 0.11)) * Math.exp(-(t - 0.11) * 10) * 0.36 : 0;
      l = t1 + t2 * 0.85;
      r = t1 * 0.85 + t2;
    } else {
      // chime (warm triad shimmer)
      const freqs = [523.25, 659.25, 783.99, 1046.5];
      let sum = 0;
      for (let k = 0; k < freqs.length; k++) {
        const dt = t - k * 0.045;
        if (dt > 0) sum += Math.sin(2 * Math.PI * freqs[k] * dt) * Math.exp(-dt * 5.2) * 0.14;
      }
      l = sum * 0.95;
      r = sum * 1.05;
    }
    left[i] = l;
    right[i] = r;
  }
  writeWavStereo(outPath, left, right);
  return outPath;
}

function getEqChain(eqPreset) {
  switch (eqPreset) {
    case 'podcast_warm':
      return 'highpass=f=70,equalizer=f=210:t=q:w=1.1:g=3.0,equalizer=f=2800:t=q:w=1.4:g=1.2,highshelf=f=7000:g=-2.2,acompressor=threshold=-20dB:ratio=2.4:attack=12:release=140';
    case 'documentary_deep':
      return 'highpass=f=60,equalizer=f=135:t=q:w=1.0:g=3.2,equalizer=f=2400:t=q:w=1.5:g=1.0,highshelf=f=6000:g=-2.5,acompressor=threshold=-21dB:ratio=2.2:attack=15:release=180';
    case 'raw_clean':
      return 'highpass=f=65,alimiter=limit=0.92';
    case 'studio_crisp':
    default:
      return 'highpass=f=75,equalizer=f=160:t=q:w=1.2:g=2.0,equalizer=f=3400:t=q:w=1.4:g=2.2,highshelf=f=6500:g=-1.5,acompressor=threshold=-19dB:ratio=2.6:attack=10:release=130';
  }
}

export async function probeDuration(mediaPath) {
  const { stdout } = await execFileAsync('ffprobe', [
    '-v', 'error',
    '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1',
    mediaPath,
  ]);
  const val = parseFloat(stdout.trim());
  return Number.isFinite(val) && val > 0 ? val : 0;
}

export async function measureAudioDb(audioPath) {
  try {
    const { stderr } = await execFileAsync('ffmpeg', [
      '-hide_banner', '-i', audioPath, '-af', 'volumedetect', '-f', 'null', '-',
    ]);
    const mMean = stderr.match(/mean_volume:\s*([-\d.]+)\s*dB/);
    const mPeak = stderr.match(/max_volume:\s*([-\d.]+)\s*dB/);
    return {
      mean_db: mMean ? Number(mMean[1]) : null,
      peak_db: mPeak ? Number(mPeak[1]) : null,
    };
  } catch {
    return { mean_db: null, peak_db: null };
  }
}

/**
 * Commercial mastering pipeline for a single segment:
 * - Tightens dead silence gaps (140ms breathing room)
 * - Applies EQ preset + compression
 * - Sidechain-ducks musical BGM WAV under voiceover
 * - Mixes synced transition SFX cue at segment start
 * - Normalizes to -14 LUFS broadcast loudness
 * Returns { durationSec, bgmMixed, audioMetrics }
 */
export async function masterSegmentAndMix({
  rawAudioPath,
  outWavPath,
  workDir,
  eqPreset = 'studio_crisp',
  bgmStyle = 'tech_pulse',
  bgmVolumeDb = -21,
  sfxCue = 'whoosh',
  sfxEnabled = true,
  applyTempo = 1.0,
}) {
  const safeTempo = Math.max(0.92, Math.min(1.16, Number(applyTempo) || 1.0));
  const tempoFilter = Math.abs(safeTempo - 1.0) > 0.015 ? `atempo=${safeTempo.toFixed(2)},` : '';
  const eqChain = getEqChain(eqPreset);
  const voiceFilter = [
    'silenceremove=start_periods=1:start_silence=0.06:start_threshold=-42dB',
    'silenceremove=stop_periods=-1:stop_duration=0.28:stop_threshold=-42dB:stop_silence=0.16',
    `${tempoFilter}${eqChain}`,
  ].join(',');

  const voPolishedPath = path.join(workDir, `vo_polished_${Date.now()}_${Math.random().toString(36).slice(2, 6)}.wav`);
  await execFileAsync('ffmpeg', [
    '-y', '-hide_banner', '-loglevel', 'error',
    '-i', rawAudioPath,
    '-af', voiceFilter,
    '-ar', '48000', '-ac', '2',
    voPolishedPath,
  ]);
  const voDur = Math.max(1.2, await probeDuration(voPolishedPath));

  const useBgm = bgmStyle && bgmStyle !== 'none';
  const useSfx = Boolean(sfxEnabled && sfxCue && sfxCue !== 'none');

  if (!useBgm && !useSfx) {
    await execFileAsync('ffmpeg', [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', voPolishedPath,
      '-af', 'loudnorm=I=-14:TP=-1.2:LRA=9',
      '-ar', '48000', '-ac', '2',
      outWavPath,
    ]);
    fs.rmSync(voPolishedPath, { force: true });
    return {
      durationSec: await probeDuration(outWavPath),
      bgmMixed: false,
      audioMetrics: await measureAudioDb(outWavPath),
    };
  }

  const inputs = ['-i', voPolishedPath];
  const filterParts = ['[0:a]asplit=2[vo_main][vo_sc]'];
  const mixTags = ['[vo_main]'];
  let idx = 1;

  if (useBgm) {
    const bgmPath = path.join(workDir, `bgm_${bgmStyle}.wav`);
    if (!fs.existsSync(bgmPath)) generateBgmLoopWav(bgmStyle, bgmPath, 16);
    inputs.push('-stream_loop', '-1', '-t', (voDur + 0.5).toFixed(2), '-i', bgmPath);
    const volDb = Math.max(-32, Math.min(-14, Number(bgmVolumeDb) || -21));
    const fadeOutStart = Math.max(0.4, voDur - 0.55).toFixed(2);
    filterParts.push(
      `[${idx}:a]volume=${volDb}dB,afade=t=in:st=0:d=0.25,afade=t=out:st=${fadeOutStart}:d=0.55[bg_raw]`,
      '[bg_raw][vo_sc]sidechaincompress=threshold=0.03:ratio=4.5:attack=18:release=240:makeup=1[bg_duck]'
    );
    mixTags.push('[bg_duck]');
    idx++;
  } else {
    filterParts.push('[vo_sc]anullsink');
  }

  if (useSfx) {
    const sfxPath = path.join(workDir, `sfx_${sfxCue}.wav`);
    if (!fs.existsSync(sfxPath)) generateSfxWav(sfxCue, sfxPath);
    inputs.push('-i', sfxPath);
    const sfxGain = sfxCue === 'impact' ? '-11dB' : sfxCue === 'chime' ? '-13dB' : '-14dB';
    filterParts.push(`[${idx}:a]volume=${sfxGain},adelay=20|20,apad=whole_dur=${voDur.toFixed(2)}[sfx_out]`);
    mixTags.push('[sfx_out]');
  }

  filterParts.push(`${mixTags.join('')}amix=inputs=${mixTags.length}:duration=first:normalize=0:dropout_transition=0,loudnorm=I=-14:TP=-1.2:LRA=9[out]`);

  let bgmMixed = false;
  try {
    await execFileAsync('ffmpeg', [
      '-y', '-hide_banner', '-loglevel', 'error',
      ...inputs,
      '-filter_complex', filterParts.join(';'),
      '-map', '[out]',
      '-t', voDur.toFixed(3),
      '-ar', '48000', '-ac', '2',
      outWavPath,
    ]);
    bgmMixed = Boolean(useBgm);
  } catch (err) {
    console.warn('[audioDesign] mix fallback to voice-only:', err?.message || err);
    await execFileAsync('ffmpeg', [
      '-y', '-hide_banner', '-loglevel', 'error',
      '-i', voPolishedPath,
      '-af', 'loudnorm=I=-14:TP=-1.2:LRA=9',
      '-ar', '48000', '-ac', '2',
      outWavPath,
    ]);
  } finally {
    fs.rmSync(voPolishedPath, { force: true });
  }
  return {
    durationSec: await probeDuration(outWavPath),
    bgmMixed,
    audioMetrics: await measureAudioDb(outWavPath),
  };
}
