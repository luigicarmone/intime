// plugin/ is what Premiere loads (boot.js + app.js); demo/build/ is the same panel for the browser.
import { build } from "esbuild";
import fs from "node:fs";
const opt = { bundle: true, target: "es2020", charset: "utf8", logLevel: "warning", legalComments: "inline", loader: { ".html": "text", ".css": "text" }, format: "iife" };
await Promise.all([
  build({ ...opt, entryPoints: ["src/main.js"], outfile: "plugin/app.js" }),
  build({ ...opt, entryPoints: ["src/boot.js"], outfile: "plugin/boot.js", format: "cjs", external: ["premierepro", "uxp", "fs"] }),
  build({ ...opt, entryPoints: ["src/cep-app.js"], outfile: "cep/app.js", loader: { ...opt.loader, ".jsx": "text" } }),
  build({ ...opt, entryPoints: ["src/cep.js"], outfile: "cep/cep.js" }),
  build({ ...opt, entryPoints: ["src/demo.js"], outfile: "demo/build/demo.js" }),
]);
fs.copyFileSync("plugin/app.js", "demo/build/app.js");
fs.writeFileSync("demo/build/index.html", `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><title>In Time, demo</title>
<style>body{display:flex;flex-direction:column}#demo{flex-shrink:0;padding:10px 14px;background:#151a1b;color:#fff;font:13px "Helvetica Neue",Arial}#demo>*{margin-right:14px}#root{flex:none;height:720px;width:640px}</style></head>
<body><div id="demo"><b>Demo senza Premiere</b><button id="play">Play</button><button id="undo">Annulla (come Cmd+Z)</button><label>Prova con una tua canzone <input type="file" id="file" accept=".wav,.mp3,.aif,.aiff"></label></div>
<div id="root"></div><script src="app.js"></script><script src="demo.js"></script></body></html>`);
