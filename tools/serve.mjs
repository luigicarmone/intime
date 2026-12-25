import http from "node:http"; import fs from "node:fs"; import path from "node:path";
await import("./build.mjs");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css" };
const port = Number(process.env.PORT) || 5178;
http.createServer((q, r) => {
  const u = q.url.split("?")[0], n = path.basename(u) || "index.html", f = path.join(u.startsWith("/update/") ? "demo/update" : "demo/build", n);
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "Content-Type": types[path.extname(f)] || "application/octet-stream", "Cache-Control": "no-store" }); r.end(fs.readFileSync(f));
}).listen(port, "127.0.0.1", () => console.log(`Demo: http://localhost:${port}`));
