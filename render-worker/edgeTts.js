/**
 * Pure Node.js Microsoft Edge-TTS client (ports edge_tts 7.4.2 Sec-MS-GEC v2 DRM + SSML prosody).
 * Zero external Python/FFmpeg dependency — runs directly on Cloud Run nodejs22!
 */
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import WebSocket from 'ws';

const BASE_URL = 'speech.platform.bing.com/consumer/speech/synthesize/readaloud';
const TRUSTED_CLIENT_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const CHROMIUM_FULL_VERSION = '143.0.3650.75';
const CHROMIUM_MAJOR_VERSION = CHROMIUM_FULL_VERSION.split('.')[0];
const SEC_MS_GEC_VERSION = `2-${CHROMIUM_FULL_VERSION}`;
const WSS_BASE = `wss://${BASE_URL}/edge/v1?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}`;
const WIN_EPOCH = 11644473600;
const MP3_BYTES_PER_SEC = 48000 / 8; // 48 kbps CBR = 6000 B/s

const SHA256_INITIAL = [
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
  0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
];
const SHA256_STATE = [
  0xfd9fbea2, 0x91243ce7, 0xbe499094, 0xcd2e1e0a,
  0x6c006f49, 0x04bd35ab, 0xfeb0a7e4, 0x03effbd2,
];
const SHA256_SCHEDULE = [
  0xeb24bf9e, 0x1558691f, 0xa0c09ee2, 0x0cfa32ba, 0xa622ee8c, 0xd1dd9491, 0xc0dd25a0,
  0xf9e70ab6, 0xf0c31573, 0x7058ce4e, 0x7188e606, 0x00e5ab33, 0xd258b060, 0x72766564,
];
const SHA256_ROUND_CONSTANTS = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];
const SHA256_ADJUSTMENT = 0xc9dc06a7;
const SHA256_BLOCK_CONSTANTS = [
  ...SHA256_ROUND_CONSTANTS.slice(0, 14),
  SHA256_ADJUSTMENT,
  ...SHA256_ROUND_CONSTANTS.slice(15),
];
const SHA256_SIGMA0_ADJ = 0x059c0b80;
const SHA256_SIGMA1_ADJ = 0x000b92c0;
const CS64_COEFFICIENTS = [
  [0xe82e91b1, 0xb32700d0], [0x44de24c6, 0x88dff51d], [0x3beb65bc, 0x29514038], [0xc89c5933, 0xb328cbdf],
  [0x8d1ec211, 0xd405b4d5], [0x314ef5d5, 0x26e55f3c], [0xe92491b1, 0x607801c6], [0xf0a5b9d5, 0x82b2c1fb],
  [0x06064cf3, 0xfa51a3da], [0xda79fa60, 0x207cc464], [0xbed20560, 0x3c3c74f3], [0x89f9c9f8, 0xd2d14b61],
  [0x35fa38c6, 0xbb04a2c1], [0xcb49e3c6, 0xc5626167],
];
const CS64_FACTOR = 0x82893933;
const CS64_ADJ0 = 0xf2f90b1a;
const CS64_ADJ1 = 0x0b1a0000;

const u32 = (x) => x >>> 0;
const rol16 = (v) => u32(((v << 16) | (v >>> 16)));
const ror = (v, n) => u32((v >>> n) | (v << (32 - n)));
const sigma0 = (v) => u32(ror(v, 7) ^ ror(v, 18) ^ (v >>> 3));
const sigma1 = (v) => u32(ror(v, 17) ^ ror(v, 19) ^ (v >>> 10));

function expandSchedule(words, firstWord = 16) {
  for (let i = firstWord; i < 64; i++) {
    words[i] = u32(sigma1(words[i - 2]) + words[i - 7] + sigma0(words[i - 15]) + words[i - 16]);
  }
}

function sha256Rounds(state, words, firstRound = 0) {
  let [a, b, c, d, e, f, g, h] = state;
  const K = firstRound === 14 ? SHA256_BLOCK_CONSTANTS : SHA256_ROUND_CONSTANTS;
  for (let i = firstRound; i < 64; i++) {
    const s1 = u32(ror(e, 6) ^ ror(e, 11) ^ ror(e, 25));
    const ch = u32((e & f) ^ (~e & g));
    const t1 = u32(h + s1 + ch + K[i] + words[i]);
    const s0 = u32(ror(a, 2) ^ ror(a, 13) ^ ror(a, 22));
    const maj = u32((a & b) ^ (a & c) ^ (b & c));
    const t2 = u32(s0 + maj);
    h = g; g = f; f = e; e = u32(d + t1); d = c; c = b; b = a; a = u32(t1 + t2);
  }
  return [a, b, c, d, e, f, g, h];
}

function sha256Init(data7) {
  const words = new Array(14).fill(0);
  words[14] = u32((data7[0] << 16) | (data7[1] << 8) | data7[2]);
  words[15] = u32((data7[3] << 24) | (data7[4] << 16) | (data7[5] << 8) | data7[6]);
  for (let i = 16; i < 30; i++) {
    let v = SHA256_SCHEDULE[i - 16];
    if (i - 2 >= 14) {
      const s = sigma1(words[i - 2]);
      v = u32(v + (i === 16 ? u32(s ^ SHA256_SIGMA1_ADJ) : s));
    }
    if (i - 7 >= 14) v = u32(v + words[i - 7]);
    if (i - 15 >= 14) {
      const s = sigma0(words[i - 15]);
      v = u32(v + (i === 29 ? u32(s ^ SHA256_SIGMA0_ADJ) : s));
    }
    words[i] = v;
  }
  words[30] = u32(
    sigma1(words[28]) + words[23] + sigma0(words[15]) + words[14] + SHA256_ADJUSTMENT - SHA256_ROUND_CONSTANTS[14]
  );
  expandSchedule(words, 31);
  const working = sha256Rounds(SHA256_STATE, words, 14);
  return SHA256_INITIAL.map((x, i) => u32(x + working[i]));
}

function sha256Digest(dataBuf) {
  const len = 57 + dataBuf.length;
  const zeroPadLen = ((55 - len) % 64 + 64) % 64;
  const tail = dataBuf.subarray(7);
  const padded = Buffer.alloc(tail.length + 1 + zeroPadLen + 8);
  tail.copy(padded, 0);
  padded[tail.length] = 0x80;
  padded.writeBigUInt64BE(BigInt(len) * 8n, padded.length - 8);

  let state = sha256Init(dataBuf.subarray(0, 7));
  for (let off = 0; off < padded.length; off += 64) {
    const words = new Array(64);
    for (let j = 0; j < 16; j++) words[j] = padded.readUInt32BE(off + j * 4);
    expandSchedule(words, 16);
    const working = sha256Rounds(state, words, 0);
    state = state.map((x, i) => u32(x + working[i]));
  }
  const out = Buffer.alloc(32);
  for (let i = 0; i < 8; i++) out.writeUInt32BE(state[i], i * 4);
  return out;
}

function wordsLe4Even(buf) {
  const padLen = (4 - (buf.length % 4)) % 4;
  const padded = Buffer.concat([buf, Buffer.alloc(padLen)]);
  const words = [];
  for (let i = 0; i < padded.length; i += 4) words.push(padded.readUInt32LE(i));
  if (words.length % 2 === 1) words.push(0);
  return words;
}

function cs64Digest(dataBuf, digestBuf) {
  const keyA = u32(digestBuf.readUInt32LE(0) | 1);
  const keyB = u32(digestBuf.readUInt32LE(4) | 1);
  const facA = u32(Math.imul(keyA, CS64_FACTOR));
  const facB = u32(Math.imul(keyB, CS64_FACTOR));

  const terms = CS64_COEFFICIENTS.map(([c], i) => u32(Math.imul(c, i % 2 === 0 ? facA : facB)));
  const offsets = CS64_COEFFICIENTS.map(([, o]) => u32(o));

  const wlist = wordsLe4Even(Buffer.concat([Buffer.from([0]), dataBuf]));
  for (let i = 0; i < wlist.length; i++) {
    const w = wlist[i];
    let term = u32(Math.imul(w, i % 2 === 0 ? keyA : keyB));
    let off = u32(Math.imul(rol16(w), i % 2 === 0 ? 0xef0569fb : 0xc31713db));
    if (i === 0) {
      term = u32(term + Math.imul(CS64_ADJ0, facA));
      off = u32(off + CS64_ADJ1);
    }
    terms.push(term);
    offsets.push(off);
  }

  let swapAcc = 0, swapLast = 0, state = 0, acc = 0;
  for (let i = 0; i < terms.length; i += 2) {
    const x = terms[i], y = terms[i + 1];
    let t = rol16(u32(offsets[i] + x));
    let q = u32(Math.imul(t, 0x76f50f34));
    swapAcc = u32(swapAcc + u32(Math.imul(rol16(q), 0xc3efea97) + q));
    t = rol16(u32(offsets[i + 1] + y));
    q = u32(Math.imul(t, 0x1881ce3c));
    swapLast = u32(Math.imul(rol16(q), 0x35bd1ec9) + q);
    swapAcc = u32(swapAcc + swapLast);

    state = u32(Math.imul(state, keyA) + x);
    state = u32(Math.imul(rol16(state), 0xcf98b111));
    state = u32(Math.imul(rol16(state), 0x87085b9f));
    state = u32(Math.imul(rol16(state), 0x12ceb96d));
    state = u32(Math.imul(rol16(state), 0x257e1d83));
    acc = u32(acc + state);
    t = u32(Math.imul(state, keyB) + y);
    t = u32(Math.imul(rol16(t), 0xa27416f5));
    t = u32(Math.imul(rol16(t), 0xd38396ff));
    state = u32(Math.imul(rol16(u32(Math.imul(rol16(t), 0x7c932b89))), 0xbfa49f69));
    acc = u32(acc + state);
  }
  const out = Buffer.alloc(8);
  out.writeUInt32LE(u32(swapLast ^ state), 0);
  out.writeUInt32LE(u32(swapAcc ^ acc), 4);
  return out;
}

export function generateSecMsGecV2(unixTimestampSec = null) {
  let ticks = unixTimestampSec === null ? Date.now() / 1000 : Number(unixTimestampSec);
  ticks += WIN_EPOCH;
  ticks -= ticks % 300;
  ticks *= 1e7;
  const str = `${Math.round(ticks)}${TRUSTED_CLIENT_TOKEN}`;
  const data = Buffer.from(str, 'ascii');
  const sha = sha256Digest(data);
  const cs = cs64Digest(data, sha);
  return `${cs.toString('hex').toUpperCase()}-${sha.toString('hex').toUpperCase()}`;
}

const PRONUNCIATION_RULES = [
  [/\byetone\/alma\b/gi, 'Alma', 'yetone/alma → Alma'],
  [/\bmacOS\b/gi, 'Mac OS', 'macOS → Mac OS'],
  [/\biOS\b/gi, 'I O S', 'iOS → I O S'],
  [/\bGUI\b/gi, '图形界面', 'GUI → 图形界面'],
  [/\bAPI\b/gi, 'A P I', 'API → A P I'],
  [/\bCLI\b/gi, '命令行', 'CLI → 命令行'],
  [/\bREADME\b/gi, '说明文档', 'README → 说明文档'],
  [/\bLLM\b/gi, '大模型', 'LLM → 大模型'],
  [/\b9:16\b/g, '9比16', '9:16 → 9比16'],
  [/\b16:9\b/g, '16比9', '16:9 → 16比9'],
  [/\b3:4\b/g, '3比4', '3:4 → 3比4'],
  [/(\d+)\s*[–\-~]\s*(\d+)\s*(秒|分钟|天|步|个)/g, '$1到$2$3', '数字区间自然读法'],
  [/(\d+(?:\.\d+)?)%/g, '百分之$1', '百分比中文读法'],
];

export function normalizeTextForTts(text) {
  let out = String(text || '').trim().replace(/[「」【】『』]/g, '').replace(/——/g, '，');
  const fixes = [];
  for (const [re, repl, rule] of PRONUNCIATION_RULES) {
    if (re.test(out)) {
      const next = out.replace(re, repl);
      if (next !== out) {
        fixes.push({ rule });
        out = next;
      }
    }
  }
  out = out
    .replace(/([\u4e00-\u9fff])([A-Za-z0-9])/g, '$1 $2')
    .replace(/([A-Za-z0-9])([\u4e00-\u9fff])/g, '$1 $2')
    .replace(/\s{2,}/g, ' ')
    .trim();
  return { text: out, fixes };
}

function escapeXml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

function parsePct(s) {
  const m = String(s || '0').match(/([+-]?\d+)/);
  return m ? Number(m[1]) : 0;
}

function fmtPct(v) {
  const c = Math.max(-25, Math.min(25, Math.round(v)));
  return c >= 0 ? `+${c}%` : `${c}%`;
}

function fmtHz(v) {
  const c = Math.max(-10, Math.min(10, Math.round(v)));
  return c >= 0 ? `+${c}Hz` : `${c}Hz`;
}

function synthesizeSingleBeatWs(text, voiceId, rate, pitch) {
  return new Promise((resolve, reject) => {
    const reqId = crypto.randomBytes(16).toString('hex');
    const muid = crypto.randomBytes(16).toString('hex').toUpperCase();
    const gec = generateSecMsGecV2();
    const wsUrl = `${WSS_BASE}&ConnectionId=${reqId}&Sec-MS-GEC=${gec}&Sec-MS-GEC-Version=${SEC_MS_GEC_VERSION}`;
    const ws = new WebSocket(wsUrl, {
      headers: {
        Pragma: 'no-cache',
        'Cache-Control': 'no-cache',
        Origin: 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',
        'User-Agent': `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${CHROMIUM_MAJOR_VERSION}.0.0.0 Safari/537.36 Edg/${CHROMIUM_MAJOR_VERSION}.0.0.0`,
        'Accept-Language': 'en-US,en;q=0.9',
        Cookie: `muid=${muid};`,
      },
      handshakeTimeout: 10000,
    });

    const audioChunks = [];
    let finished = false;
    const timer = setTimeout(() => {
      if (!finished) {
        finished = true;
        ws.terminate();
        reject(new Error('Edge-TTS synthesis timeout'));
      }
    }, 18000);

    ws.on('open', () => {
      const ts = new Date().toUTCString();
      ws.send(
        `X-Timestamp:${ts}\r\n` +
        'Content-Type:application/json; charset=utf-8\r\n' +
        'Path:speech.config\r\n\r\n' +
        '{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"true","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r\n'
      );
      const ssml =
        `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'>` +
        `<voice name='${escapeXml(voiceId)}'>` +
        `<prosody pitch='${escapeXml(pitch)}' rate='${escapeXml(rate)}' volume='+0%'>` +
        `${escapeXml(text)}` +
        `</prosody></voice></speak>`;
      ws.send(
        `X-RequestId:${reqId}\r\n` +
        'Content-Type:application/ssml+xml\r\n' +
        `X-Timestamp:${ts}\r\n` +
        'Path:ssml\r\n\r\n' +
        ssml
      );
    });

    ws.on('message', (data, isBinary) => {
      if (isBinary) {
        const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
        if (buf.length < 2) return;
        const headerLen = buf.readUInt16BE(0);
        const headerStr = buf.subarray(2, 2 + headerLen).toString('utf8');
        if (headerStr.includes('Path:audio')) {
          audioChunks.push(buf.subarray(2 + headerLen));
        }
      } else {
        const txt = data.toString('utf8');
        if (txt.includes('Path:turn.end')) {
          finished = true;
          clearTimeout(timer);
          ws.close();
          resolve(Buffer.concat(audioChunks));
        }
      }
    });

    ws.on('error', (err) => {
      if (!finished) {
        finished = true;
        clearTimeout(timer);
        reject(err);
      }
    });

    ws.on('close', () => {
      if (!finished) {
        finished = true;
        clearTimeout(timer);
        if (audioChunks.length > 0) resolve(Buffer.concat(audioChunks));
        else reject(new Error('Edge-TTS closed before returning audio'));
      }
    });
  });
}

function splitClauses(narration) {
  const raw = String(narration || '').split(/(?<=[。！？；\n])/).map((s) => s.trim()).filter(Boolean);
  const out = [];
  for (const seg of raw) {
    if (seg.length > 28 && seg.includes('，')) {
      let buf = '';
      for (const p of seg.split(/(?<=，)/).map((x) => x.trim()).filter(Boolean)) {
        if (buf && buf.length + p.length > 25) {
          out.push(buf);
          buf = p;
        } else {
          buf += p;
        }
      }
      if (buf) out.push(buf);
    } else {
      out.push(seg);
    }
  }
  return out.length ? out : [String(narration || '').trim()];
}

// Exact 144-byte silent MPEG-2 Layer III frame (24kHz, mono, 48kbps, 24ms/frame) verified with FFmpeg
const SILENT_MP3_FRAME_144 = Buffer.alloc(144, 0);
Buffer.from('fff364c40000000348000000', 'hex').copy(SILENT_MP3_FRAME_144, 0);
SILENT_MP3_FRAME_144.fill(0x55, 13, 144); // safe zero-energy padding bytes

function buildSilenceMp3(pauseMs) {
  const frames = Math.max(0, Math.min(80, Math.round(Math.max(0, pauseMs) / 24)));
  if (!frames) return null;
  return Buffer.concat(Array.from({ length: frames }, () => SILENT_MP3_FRAME_144));
}

export async function synthesizeBranchAudioToCache({ scenes, voiceConfig, cacheDir, cacheKey, sceneIndexOffset = 0, totalScenesOverride = null }) {
  fs.mkdirSync(cacheDir, { recursive: true });
  const fullName = `full_${cacheKey}.mp3`;
  const hookName = `hook15_${cacheKey}.mp3`;
  const fullPath = path.join(cacheDir, fullName);
  const hookPath = path.join(cacheDir, hookName);

  const voiceId = String(voiceConfig?.voice_id || 'zh-CN-YunxiNeural');
  const baseRate = parsePct(voiceConfig?.base_rate || '+2%');
  const basePitch = parsePct(voiceConfig?.base_pitch || '+0Hz');
  const pauseScale = Math.max(0.6, Math.min(Number(voiceConfig?.pause_scale ?? 1.0), 1.8));
  const intensity = Math.max(0.2, Math.min(Number(voiceConfig?.emotion_intensity ?? 0.55), 1.0));
  const turnMarkers = ['但', '不过', '问题是', '先别', '等等', '反过来', '现实是', '可如果'];

  const chunks = [];
  const hookChunks = [];
  let hookBytes = 0;
  let totalBytes = 0;
  let totalChars = 0;
  let totalPauseMs = 0;
  let pauseCount = 0;
  const fixes = [];
  const seenRules = new Set();

  for (let si = 0; si < scenes.length; si++) {
    const absSceneIdx = si + Number(sceneIndexOffset || 0);
    const absTotalScenes = Number(totalScenesOverride || scenes.length);
    const sc = scenes[si];
    const clauses = splitClauses(sc.narration || '');
    for (let ci = 0; ci < clauses.length; ci++) {
      const clause = clauses[ci];
      const { text: norm, fixes: fxs } = normalizeTextForTts(clause);
      for (const fx of fxs) {
        if (!seenRules.has(fx.rule)) {
          seenRules.add(fx.rule);
          fixes.push(fx);
        }
      }
      if (!norm || !/[\u4e00-\u9fffA-Za-z0-9]/.test(norm)) continue;

      const isFirst = absSceneIdx === 0 && ci === 0;
      const isQ = /[？?]/.test(clause);
      const isTurn = turnMarkers.some((m) => clause.startsWith(m) || (clause.length > 6 && clause.slice(0, 8).includes(m)));
      const isCaveat = sc.visual_type === 'pitfall_card' || isTurn;
      const isClose = (sc.visual_type === 'summary_cta' || absSceneIdx === absTotalScenes - 1) && ci === clauses.length - 1;

      const isHookZone = absSceneIdx === 0 || (hookBytes / MP3_BYTES_PER_SEC < 15.0);
      let rD = isHookZone ? 3 : (ci % 2 === 0 ? 1 : -1);
      let pD = isHookZone ? 1 : 0;
      let pauseMs = 140;
      if (isFirst) { rD = Math.round(3 + intensity * 2); pD = 1; pauseMs = 170; pauseCount++; }
      else if (isCaveat) { rD = -4; pD = -2; pauseMs = 240; pauseCount++; }
      else if (isQ) { rD = 0; pD = 1; pauseMs = 260; pauseCount++; }
      else if (isClose) { rD = -2; pD = -1; pauseMs = 220; pauseCount++; }
      else if (/[。；]$/.test(clause)) { pauseMs = 180; pauseCount++; }

      let buf = null;
      let lastErr = null;
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          buf = await synthesizeSingleBeatWs(norm, voiceId, fmtPct(baseRate + rD), fmtHz(basePitch + pD));
          if (buf && buf.length > 300) break;
        } catch (e) {
          lastErr = e;
        }
      }
      if (!buf || buf.length <= 300) {
        throw new Error(`实时 Edge-TTS 合成失败：${lastErr?.message || 'empty audio'}`);
      }
      chunks.push(buf);
      totalBytes += buf.length;
      totalChars += clause.replace(/[\s，。！？；：、]/g, '').length;

      if (hookBytes / MP3_BYTES_PER_SEC < 14.5) {
        hookChunks.push(buf);
        hookBytes += buf.length;
      }

      // Real pause synthesis scaled by pause_scale (eliminates dead `void pauseMs;` bug!)
      const scaledPauseMs = Math.round(pauseMs * pauseScale);
      const isLastGlobal = absSceneIdx === absTotalScenes - 1 && ci === clauses.length - 1;
      if (!isLastGlobal && scaledPauseMs >= 24) {
        const silenceBuf = buildSilenceMp3(scaledPauseMs);
        if (silenceBuf) {
          chunks.push(silenceBuf);
          totalBytes += silenceBuf.length;
          totalPauseMs += scaledPauseMs;
          if (hookBytes / MP3_BYTES_PER_SEC < 14.5) {
            hookChunks.push(silenceBuf);
            hookBytes += silenceBuf.length;
          }
        }
      }
    }
  }

  const fullBuf = Buffer.concat(chunks);
  const hookBuf = Buffer.concat(hookChunks.length ? hookChunks : chunks.slice(0, 1));
  fs.writeFileSync(fullPath, fullBuf);
  fs.writeFileSync(hookPath, hookBuf);

  const durationSec = Number((totalBytes / MP3_BYTES_PER_SEC).toFixed(2));
  const hook15Sec = Number((hookBuf.length / MP3_BYTES_PER_SEC).toFixed(2));
  const cps = Number((totalChars / Math.max(durationSec, 0.5)).toFixed(2));
  const verdict = cps > 5.4 ? '语速偏快建议放慢' : pauseCount < 2 ? '停顿偏少建议舒缓' : cps < 2.8 ? '语速偏慢可略微提速' : '自然流畅';

  return {
    fullFile: fullName,
    hookFile: hookName,
    audio_full_url: `/api/tts-cache/${fullName}`,
    audio_15s_url: `/api/tts-cache/${hookName}`,
    duration_sec: durationSec,
    hook_15s_duration_sec: hook15Sec,
    pause_scale_applied: pauseScale,
    total_pause_ms: totalPauseMs,
    audition_quality_report: {
      voice_id: voiceId,
      duration_sec: durationSec,
      hook_15s_duration_sec: hook15Sec,
      chars_per_sec: cps,
      pause_count: pauseCount,
      total_pause_ms: totalPauseMs,
      pause_scale: pauseScale,
      mean_db: null,
      peak_db: null,
      pronunciation_fixes: fixes,
      verdict,
    },
  };
}
