// WAV / AIFF / MP3 to mono Float32Array, in plain JS: UXP has no Web Audio and WebAssembly is not safe there.
import { T } from "../i18n.js";
import mp3 from "js-mp3";

const pause = () => new Promise((r) => setTimeout(r, 0));

// Averages groups of samples so that the analysis works around 22 kHz.
class Mono {
  constructor(sr, frames) {
    this.k = Math.max(1, Math.round(sr / 22050));
    this.sr = sr / this.k;
    this.out = new Float32Array(Math.ceil(frames / this.k) + 1);
    this.n = 0; this.acc = 0; this.c = 0;
  }
  push(v) {
    this.acc += v;
    if (++this.c === this.k) {
      if (this.n === this.out.length) {
        const bigger = new Float32Array(this.out.length * 2);
        bigger.set(this.out); this.out = bigger;
      }
      this.out[this.n++] = this.acc / this.k;
      this.acc = 0; this.c = 0;
    }
  }
  done() { return { sr: this.sr, samples: this.out.subarray(0, this.n), duration: this.n / this.sr }; }
}

const tag = (dv, p) => String.fromCharCode(dv.getUint8(p), dv.getUint8(p + 1), dv.getUint8(p + 2), dv.getUint8(p + 3));

async function readPcm(dv, { start, bytes, ch, bits, float, sr, le }, progress) {
  const w = bits >> 3, frame = w * ch;
  const frames = Math.floor(Math.min(bytes, dv.byteLength - start) / frame);
  let get;
  if (float && bits === 32) get = (p) => dv.getFloat32(p, le);
  else if (float && bits === 64) get = (p) => dv.getFloat64(p, le);
  else if (bits === 16) get = (p) => dv.getInt16(p, le) / 32768;
  else if (bits === 24) get = le
    ? (p) => (dv.getInt8(p + 2) * 65536 + dv.getUint16(p, true)) / 8388608
    : (p) => (dv.getInt16(p) * 256 + dv.getUint8(p + 2)) / 8388608;
  else if (bits === 32) get = (p) => dv.getInt32(p, le) / 2147483648;
  else if (bits === 8) get = le ? (p) => (dv.getUint8(p) - 128) / 128 : (p) => dv.getInt8(p) / 128;
  else throw new Error(T(`Formato audio a ${bits} bit non supportato.`, `${bits}-bit audio isn't supported.`));
  const m = new Mono(sr, frames);
  for (let i = 0, p = start; i < frames; i++, p += frame) {
    let s = 0;
    for (let c = 0; c < ch; c++) s += get(p + c * w);
    m.push(s / ch);
    if ((i & 0x7ffff) === 0x7ffff) { progress(i / frames); await pause(); }
  }
  return m.done();
}

function parseWav(dv) {
  let p = 12, f = null;
  while (p + 8 <= dv.byteLength) {
    const id = tag(dv, p), size = dv.getUint32(p + 4, true);
    if (id === "fmt ") {
      let code = dv.getUint16(p + 8, true);
      if (code === 0xfffe) code = dv.getUint16(p + 32, true);
      if (code !== 1 && code !== 3) throw new Error(T("Questo WAV è compresso: esportalo in PCM.", "This WAV is compressed: export it as PCM."));
      f = { ch: dv.getUint16(p + 10, true), sr: dv.getUint32(p + 12, true), bits: dv.getUint16(p + 22, true), float: code === 3, le: true };
    } else if (id === "data" && f) return { ...f, start: p + 8, bytes: size };
    p += 8 + size + (size & 1);
  }
  throw new Error(T("WAV danneggiato: mancano i dati audio.", "Damaged WAV: the audio data is missing."));
}

function parseAiff(dv) {
  let p = 12, f = null, data = null;
  const aifc = tag(dv, 8) === "AIFC";
  while (p + 8 <= dv.byteLength) {
    const id = tag(dv, p), size = dv.getUint32(p + 4);
    if (id === "COMM") {
      const exp = (dv.getUint16(p + 16) & 0x7fff) - 16383;
      const sr = dv.getUint32(p + 18) * 2 ** (exp - 31);
      const comp = aifc ? tag(dv, p + 26) : "NONE";
      if (!["NONE", "sowt", "fl32", "FL32"].includes(comp)) throw new Error(T("Questo AIFF è compresso: esportalo in WAV.", "This AIFF is compressed: export it as WAV."));
      f = { ch: dv.getUint16(p + 8), bits: dv.getUint16(p + 14), sr, float: /fl32/i.test(comp), le: comp === "sowt" };
    } else if (id === "SSND") data = { start: p + 16 + dv.getUint32(p + 8), bytes: size - 8 };
    p += 8 + size + (size & 1);
  }
  if (!f || !data) throw new Error(T("AIFF danneggiato: mancano i dati audio.", "Damaged AIFF: the audio data is missing."));
  return { ...f, ...data };
}

// Samples of silence that the encoder and decoder put before the music.
function mp3Delay(u8) {
  let p = 0;
  if (u8[0] === 0x49 && u8[1] === 0x44 && u8[2] === 0x33)
    p = 10 + (u8[6] << 21 | u8[7] << 14 | u8[8] << 7 | u8[9]);
  for (const end = Math.min(p + 4096, u8.length - 200); p < end; p++) {
    const s = String.fromCharCode(u8[p], u8[p + 1], u8[p + 2], u8[p + 3]);
    if (s !== "Xing" && s !== "Info") continue;
    const flags = u8[p + 7];
    const q = p + 8 + (flags & 1 ? 4 : 0) + (flags & 2 ? 4 : 0) + (flags & 4 ? 100 : 0) + (flags & 8 ? 4 : 0);
    const enc = (u8[q + 21] << 4) | (u8[q + 22] >> 4);
    return 1152 + (enc > 0 && enc < 3000 ? enc + 529 : 0);
  }
  return 0;
}

async function readMp3(buf, progress) {
  const dec = mp3.newDecoder(buf);
  if (!dec) throw new Error(T("Non riesco a leggere questo MP3: prova con un WAV.", "I can't read this MP3: try a WAV."));
  let skip = mp3Delay(new Uint8Array(buf));
  const m = new Mono(dec.sampleRate, dec.length / 4);
  for (let i = 0; ; i++) {
    const b = dec.buf;                     // 16 bit stereo, one frame (the first is read by newDecoder)
    if (b) {
      const u = b instanceof ArrayBuffer ? new Uint8Array(b) : b;
      const dv = new DataView(u.buffer, u.byteOffset, u.byteLength);
      for (let p = 0; p + 4 <= u.byteLength; p += 4) {
        if (skip > 0) { skip--; continue; }
        m.push((dv.getInt16(p, true) + dv.getInt16(p + 2, true)) / 65536);
      }
    }
    dec.buf = null;                        // otherwise the decoder re-copies the whole song at each frame
    if (dec.readFrame().err) break;
    if (i % 60 === 59) { progress(dec.source.pos / buf.byteLength); await pause(); }
  }
  return m.done();
}

export async function decodeAudio(buf, progress = () => {}) {
  const dv = new DataView(buf);
  if (dv.byteLength < 64) throw new Error(T("Il file audio è vuoto.", "The audio file is empty."));
  const id = tag(dv, 0);
  if (id === "RIFF" || id === "RF64") return readPcm(dv, parseWav(dv), progress);
  if (id === "FORM") return readPcm(dv, parseAiff(dv), progress);
  if (id.startsWith("ID3") || (dv.getUint8(0) === 0xff && (dv.getUint8(1) & 0xe6) === 0xe2)) return readMp3(buf, progress);
  throw new Error(T("Leggo solo WAV, AIFF e MP3. Esporta la canzone in WAV, oppure scrivi i BPM a mano.", "I only read WAV, AIFF and MP3. Export the song as WAV, or type the BPM."));
}
