import { makeShell } from "./shell.js";
const uxp = require("uxp");
makeShell({
  fs: require("fs"), bundled: window.__intime,
  env: {
    root: document.getElementById("root"), require: (name) => require(name),
    hostVersion: uxp.host && uxp.host.version, openUrl: (url) => uxp.shell.openExternal(url, "Scarica la nuova versione di In Time / Download the new version of In Time"),
  },
})().catch((e) => { document.getElementById("root").textContent = "In Time non parte / doesn't start: " + e.message; });
