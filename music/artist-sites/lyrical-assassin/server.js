import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);
const mime = { ".html":"text/html; charset=utf-8", ".svg":"image/svg+xml", ".css":"text/css; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".json":"application/json; charset=utf-8" };

const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url || "/", "http://localhost").pathname;
  if (pathname === "/health") {
    res.writeHead(200, { "content-type":"application/json; charset=utf-8", "cache-control":"no-store" });
    return res.end(JSON.stringify({ ok:true, service:"lyrical-assassin-artist" }));
  }
  const requested = pathname === "/" ? "index.html" : decodeURIComponent(pathname).replace(/^\/+/, "");
  const file = path.resolve(root, requested);
  if (!file.startsWith(root + path.sep) && file !== path.join(root, "index.html")) {
    res.writeHead(400); return res.end("Bad request");
  }
  try {
    const body = await readFile(file);
    res.writeHead(200, { "content-type":mime[path.extname(file)] || "application/octet-stream", "x-content-type-options":"nosniff" });
    res.end(body);
  } catch {
    res.writeHead(404, { "content-type":"text/plain; charset=utf-8" });
    res.end("Not found");
  }
});

server.listen(port, "0.0.0.0", () => console.log("Lyrical Assassin listening on " + port));
