// A .ccx is a zip of the plugin folder.
import { execFileSync } from "node:child_process"; import fs from "node:fs"; import path from "node:path";
const { version, id } = JSON.parse(fs.readFileSync("plugin/manifest.json", "utf8"));
fs.mkdirSync("dist", { recursive: true });
const out = path.resolve("dist", `In-Time-${version}.ccx`);
fs.rmSync(out, { force: true });
execFileSync("zip", ["-qrX", out, ".", "-x", ".DS_Store", "*/.DS_Store"], { cwd: "plugin" });
// What people receive: the plugin and the instructions, in one zip.
const zip = path.resolve("dist", "In-Time.zip"), ccx = path.resolve("dist", "In-Time.ccx");
fs.rmSync(zip, { force: true });
fs.copyFileSync(out, ccx);
execFileSync("zip", ["-qjX", zip, ccx, "packaging/LEGGIMI.txt", "packaging/README.txt"]);
fs.rmSync(ccx);
console.log(id, zip);
