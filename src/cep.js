// The part of the CEP version that is installed once: it starts the newest working copy of the panel (see shell.js).
import { makeShell } from "./shell.js";
const root = document.getElementById("root"), say = (e) => { root.textContent = "In Time non parte / doesn't start: " + e.message; };
try {
  const cep = window.__adobe_cep__, node = window.cep_node ? window.cep_node.require : window.require;
  const files = node("fs"), os = node("os");
  const data = `${os.homedir()}${os.platform() === "win32" ? "/AppData/Roaming" : "/Library/Application Support"}/In Time CEP`;
  const real = (p) => p.replace(/^plugin-data:/, data);
  const fs = {
    readFile: (p, o) => files.promises.readFile(real(p), o), writeFile: (p, v, o) => files.promises.writeFile(real(p), v, o),
    mkdir: (p) => files.promises.mkdir(real(p), { recursive: true }), unlink: (p) => files.promises.unlink(real(p)),
  };
  let hostVersion = "";
  try { hostVersion = JSON.parse(cep.getHostEnvironment()).appVersion; } catch (e) { /* only for the report */ }
  makeShell({ fs, bundled: window.__intime, env: {
    root, hostVersion, evaluate: (script, done) => cep.evalScript(script, done), readFile: files.readFile,
    openUrl: (url) => window.cep.util.openURLInDefaultBrowser(url),
  } })().catch(say);
} catch (e) { say(e); }
