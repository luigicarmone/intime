// Prepares an update: bump the version in CHANGELOG.json, run this, then commit and push to main.
// Panels already installed read update/latest.json from there.
import fs from "node:fs"; import { sha256 } from "../src/core/sha256.js";
const [{ version, notes }] = JSON.parse(fs.readFileSync("CHANGELOG.json", "utf8"));
for (const f of ["plugin/manifest.json", "package.json"]) { const j = JSON.parse(fs.readFileSync(f, "utf8")); j.version = version; fs.writeFileSync(f, JSON.stringify(j, null, 2) + "\n"); }
await import("./build.mjs"); await import("./package.mjs"); await import("./package-cep.mjs");
fs.mkdirSync("update", { recursive: true });
const code = fs.readFileSync("plugin/app.js", "utf8"), shell = Number(/SHELL = (\d+)/.exec(fs.readFileSync("src/shell.js", "utf8"))[1]);
fs.writeFileSync(`update/app-${version}.js`, code);
fs.copyFileSync(`dist/In-Time-${version}.ccx`, "update/In-Time.ccx");
fs.writeFileSync("update/latest.json", JSON.stringify({ version, sha256: sha256(code), shell, notes, download: "https://github.com/luigicarmone/intime/raw/main/update/In-Time.ccx" }, null, 2) + "\n");
// Premiere before 25.6 has its own panel, and its own updates.
fs.mkdirSync("update/cep", { recursive: true });
const cep = fs.readFileSync("cep/app.js", "utf8");
fs.writeFileSync(`update/cep/app-${version}.js`, cep);
fs.copyFileSync("dist/In-Time-Premiere-2025.zip", "update/cep/In-Time-Premiere-2025.zip");
fs.writeFileSync("update/cep/latest.json", JSON.stringify({ version, sha256: sha256(cep), shell, notes, download: "https://github.com/luigicarmone/intime/raw/main/update/cep/In-Time-Premiere-2025.zip" }, null, 2) + "\n");
console.log(`update/ pronto: ${version}`);
