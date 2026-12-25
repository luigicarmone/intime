import { sha256 } from "./core/sha256.js";
import { newer } from "./shell.js";
export const FEED = "https://raw.githubusercontent.com/luigicarmone/intime/main/update/";

export async function checkUpdate(current, feed = FEED) {
  const r = await fetch(`${feed}latest.json?t=${Date.now()}`);
  if (!r.ok) throw new Error("Non riesco a controllare gli aggiornamenti: riprova più tardi.");
  const u = await r.json();
  if (!/^\d+\.\d+\.\d+$/.test(u.version) || !/^[0-9a-f]{64}$/.test(u.sha256)) throw new Error("Aggiornamento non verificabile.");
  return newer(u.version, current) ? u : null;
}

export async function downloadUpdate(u, feed = FEED) {
  const r = await fetch(`${feed}app-${u.version}.js`);
  if (!r.ok) throw new Error("Download dell'aggiornamento non riuscito: riprova.");
  const code = await r.text();
  if (sha256(code) !== u.sha256) throw new Error("Il file scaricato è danneggiato: riprova.");
  return code;
}
