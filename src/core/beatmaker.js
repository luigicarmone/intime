// A small synthetic drum loop, used by the tests and as the demo's starter song.
export function makeBeat({ bpm = 140, bars = 32, first = 0.37, sr = 22050, style = "trap", seed = 7 } = {}) {
  const T = 60 / bpm, out = new Float32Array(Math.ceil((first + bars * 4 * T + 1) * sr));
  let r = seed; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647) * 2 - 1;
  const add = (t, len, f) => { const s = Math.round(t * sr); for (let i = 0; i < len * sr && s + i < out.length; i++) out[s + i] += f(i / sr); };
  const kick = (t, g = 0.8) => add(t, 0.3, (x) => g * Math.sin(2 * Math.PI * (48 * x + 9 * (1 - Math.exp(-x * 30)))) * Math.exp(-x * 11));
  const snare = (t) => add(t, 0.18, (x) => 0.4 * rnd() * Math.exp(-x * 22) + 0.2 * Math.sin(2 * Math.PI * 190 * x) * Math.exp(-x * 25));
  const hat = (t, g = 0.13) => add(t, 0.05, (x) => g * rnd() * Math.exp(-x * 90));
  for (let b = 0; b < bars; b++) {
    const t = first + b * 4 * T, drums = b >= 4 && b % 16 < 14;
    const note = [55, 55, 43.65, 49][b % 4];
    add(t, 4 * T, (x) => 0.07 * Math.sin(2 * Math.PI * note * 4 * x) * Math.exp(-x * 0.9) + 0.05 * Math.sin(2 * Math.PI * note * 6 * x) * Math.exp(-x * 1.3));
    if (!drums) continue;
    if (style === "trap") { kick(t); kick(t + 2.5 * T, 0.6); snare(t + 2 * T); if (b % 2) kick(t + 3.25 * T, 0.5); }
    else { kick(t); kick(t + 2 * T, 0.7); snare(t + T); snare(t + 3 * T); }
    for (let h = 0; h < 8; h++) hat(t + h * T / 2, h % 2 ? 0.09 : 0.14);
  }
  return { sr, samples: out, duration: out.length / sr };
}

export function toWav({ sr, samples }) {
  const b = new ArrayBuffer(44 + samples.length * 2), d = new DataView(b);
  const w = (p, s) => [...s].forEach((c, i) => d.setUint8(p + i, c.charCodeAt(0)));
  w(0, "RIFF"); d.setUint32(4, 36 + samples.length * 2, true); w(8, "WAVEfmt "); d.setUint32(16, 16, true);
  d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, sr, true); d.setUint32(28, sr * 2, true);
  d.setUint16(32, 2, true); d.setUint16(34, 16, true); w(36, "data"); d.setUint32(40, samples.length * 2, true);
  samples.forEach((v, i) => d.setInt16(44 + i * 2, Math.max(-1, Math.min(1, v)) * 32767, true));
  return b;
}
