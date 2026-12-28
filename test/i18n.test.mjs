import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { T, fill, fromLocale, setLanguage } from "../src/i18n.js";
import { decodeAudio } from "../src/core/decode.js";

const files = ["src/ui.js", "src/update.js", "src/cep-app.js", "src/view/picture.js", "src/view/app.html", "cep/host.jsx", ...["core", "host"].flatMap((d) => fs.readdirSync(`src/${d}`).map((f) => `src/${d}/${f}`))];
const ITALIAN = /[àèéìòù]|\b(il|la|le|gli|di|del|dei|della|sul|che|non|una|per|sono|questo|questa|riprova|taglio|tagli|canzone|scrivi|metti)\b/i;

test("la lingua viene da Premiere; se non è italiano, inglese", () => {
  for (const l of ["it", "it_IT", "it-IT"]) assert.equal(fromLocale(l), "it");
  for (const l of ["en_US", "de_DE", "ite", "", undefined]) assert.equal(fromLocale(l), "en");
});
test("in inglese la pagina non ha parole italiane", () => {
  setLanguage("en");
  const page = fill(fs.readFileSync("src/view/app.html", "utf8"));
  setLanguage("it");
  assert.ok(!/[{}|]/.test(page));
  for (const [, words] of page.matchAll(/>([^<>]+)</g)) if (words !== "Italiano") assert.ok(!ITALIAN.test(words), words);
});
test("nessuna frase italiana resta fuori da T()", () => {
  const known = [/^`(canzone|tagli|taglio) \$/, /bloccata: sbloccala/];      // the technical report, and a pair written in pieces
  for (const f of files) {
    // Without comments, and without the first half of each pair.
    const code = fs.readFileSync(f, "utf8").replace(/\{\{[^|]*\|/g, "").replace(/(^|\s)\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/\bT\(\s*(?:"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)/g, "T(");
    for (const [s] of code.matchAll(/"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`/g)) if (/ /.test(s) && !known.some((k) => k.test(s))) assert.ok(!ITALIAN.test(s), `${f}: ${s.slice(0, 140)}`);
  }
});
test("gli errori seguono la lingua scelta", async () => {
  setLanguage("en"); await assert.rejects(decodeAudio(new ArrayBuffer(10)), /empty/);
  setLanguage("it"); await assert.rejects(decodeAudio(new ArrayBuffer(10)), /vuoto/);
  assert.equal(T("sì", "yes"), "sì");
});
