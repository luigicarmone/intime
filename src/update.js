import { T } from "./i18n.js";
import { sha256 } from "./core/sha256.js";
import { newer } from "./shell.js";
export const FEED = "https://raw.githubusercontent.com/luigicarmone/intime/main/update/";

export async function checkUpdate(current, feed = FEED) {
  const r = await fetch(`${feed}latest.json?t=${Date.now()}`);
  if (!r.ok) throw new Error(T("Non riesco a controllare gli aggiornamenti: riprova più tardi.", "I can't check for updates: try again later."));
  const u = await r.json();
  if (!/^\d+\.\d+\.\d+$/.test(u.version) || !/^[0-9a-f]{64}$/.test(u.sha256)) throw new Error(T("Aggiornamento non verificabile.", "This update can't be verified."));
  return newer(u.version, current) ? u : null;
}

export async function downloadUpdate(u, feed = FEED) {
  const r = await fetch(`${feed}app-${u.version}.js`);
  if (!r.ok) throw new Error(T("Download dell'aggiornamento non riuscito: riprova.", "The update didn't download: try again."));
  const code = await r.text();
  if (sha256(code) !== u.sha256) throw new Error(T("Il file scaricato è danneggiato: riprova.", "The downloaded file is damaged: try again."));
  return code;
}
