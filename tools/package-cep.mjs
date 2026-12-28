// The version for Premiere before 25.6: a folder to copy, with the script that copies it.
import { execFileSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path";
const id = "com.luigicarmone.intime.cep", { version } = JSON.parse(fs.readFileSync("package.json", "utf8"));
const dir = path.resolve("dist", "In-Time-Premiere-2025"), zip = dir + ".zip", manifest = path.join(dir, id, "CSXS", "manifest.xml");
fs.rmSync(dir, { recursive: true, force: true }); fs.rmSync(zip, { force: true });
fs.cpSync("cep", path.join(dir, id), { recursive: true, filter: (f) => !f.endsWith(".DS_Store") });
fs.writeFileSync(manifest, fs.readFileSync(manifest, "utf8").replace(/(ExtensionBundleVersion|panel" Version)="[^"]+"/g, `$1="${version}"`));
fs.copyFileSync("plugin/LICENZE.txt", path.join(dir, id, "LICENZE.txt"));
for (const f of ["Install In Time.bat", "Uninstall In Time.bat", "LEGGIMI.txt", "README.txt"]) fs.copyFileSync(path.join("packaging/cep", f), path.join(dir, f));
execFileSync("zip", ["-qrX", zip, "."], { cwd: dir });
console.log(zip);
