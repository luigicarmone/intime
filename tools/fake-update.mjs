// Makes a pretend next version, so that the demo can show the update button.
import fs from "node:fs"; import { sha256 } from "../src/core/sha256.js";
const [{ version }] = JSON.parse(fs.readFileSync("CHANGELOG.json", "utf8")), next = version.replace(/\d+$/, (n) => +n + 1);
const code = fs.readFileSync("plugin/app.js", "utf8").replace(`version: "${version}"`, `version: "${next}"`);
fs.mkdirSync("demo/update", { recursive: true });
fs.writeFileSync(`demo/update/app-${next}.js`, code);
fs.writeFileSync("demo/update/latest.json", JSON.stringify({ version: next, sha256: sha256(code), shell: 1, notes: ["Finto aggiornamento, serve solo a provare il pulsante."] }));
