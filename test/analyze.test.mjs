import test from "node:test";
import assert from "node:assert/strict";
import { analyze } from "../src/core/analyze.js";
import { decodeAudio } from "../src/core/decode.js";
import { makeBeat, toWav } from "../src/core/beatmaker.js";

for (const [style, bpm, first] of [["trap", 140, 0.37], ["trap", 134, 0.05], ["boom", 90, 1.2], ["boom", 92.5, 0.6], ["trap", 151, 0.21], ["boom", 104, 0], ["boom", 128, 0.4]])
  test(`${style} ${bpm} BPM`, async () => {
    const a = await analyze(await decodeAudio(toWav(makeBeat({ style, bpm, first, bars: 40 }))));
    const T = 60 / bpm, beats = (a.first - first) / T;
    const ms = (beats - Math.round(beats)) * T * 1000;
    assert.equal(a.bpm, bpm);
    assert.ok(Math.abs(ms) < 8, `attacco sbagliato di ${ms.toFixed(1)} ms`);
    assert.equal(((Math.round(beats) % 4) + 4) % 4, 0, "l'1 è sul beat sbagliato");
    assert.ok(a.drift < 0.02, `deriva ${a.drift}`);
  });

test("segnala una canzone che scivola fuori dalla griglia", async () => {
  const { samples, sr } = makeBeat({ bpm: 134, bars: 80 });
  const slid = new Float32Array(samples.length);        // slows down by 0.18% during the first minute
  for (let i = 0; i < slid.length; i++) { const t = i / sr, x = (t - Math.min(t, 60) * 0.0018) * sr, k = Math.floor(x); slid[i] = samples[k] + ((samples[k + 1] || 0) - samples[k]) * (x - k); }
  const a = await analyze({ samples: slid, sr, duration: slid.length / sr });
  assert.ok(a.drift > 0.05, `deriva ${a.drift}`);
});
