// The whole panel for Premiere before 25.6: the file that updates replace. It carries host.jsx with it,
// so that the half that runs inside Premiere is updated too.
import { cepHost } from "./host/cep.js";
import { startUi, VERSION } from "./ui.js";
import { FEED } from "./update.js";
import { T } from "./i18n.js";
import jsx from "../cep/host.jsx";

// What core/decode.js can't read (M4A, FLAC...) goes to the browser's own decoder.
async function decode(buffer) {
  const c = new OfflineAudioContext(1, 1, 44100), a = await c.decodeAudioData(buffer), n = a.numberOfChannels, k = 2;
  const all = Array.from({ length: n }, (_, i) => a.getChannelData(i)), samples = new Float32Array(Math.floor(a.length / k));
  for (let i = 0; i < samples.length; i++) { let v = 0; for (const d of all) v += d[i * k] + d[i * k + 1]; samples[i] = v / (n * k); }
  return { sr: a.sampleRate / k, samples, duration: a.duration };
}
// The page can't use the clipboard without a permission that CEP never asks for.
function copy(text) {
  const t = document.createElement("textarea");
  t.value = text; document.body.appendChild(t); t.select();
  const ok = document.execCommand("copy");
  t.remove();
  if (!ok) throw new Error(T("Non riesco a copiare: manda uno screenshot.", "I can't copy it: send a screenshot."));
}

window.__intime = {
  version: VERSION,
  start(env) {
    const host = cepHost(env.evaluate, env.readFile, decode);
    host.version = env.hostVersion;
    // Requests are answered in order: this comes before the first reading.
    env.evaluate(`${jsx}\n$.global.InTime = InTime; "ok";`, (r) => { if (r !== "ok") host.trouble = `host.jsx: ${r}`; });
    let locale = "";
    try { locale = JSON.parse(window.__adobe_cep__.getHostEnvironment()).appUILocale; } catch (e) { /* the system's language */ }
    const onLanguage = (l) => env.evaluate(`$.global.InTime.english = ${l === "en"}; "ok";`, () => {});
    return startUi(host, { ...env, locale, onLanguage, copy, feed: `${FEED}cep/` });
  },
};
