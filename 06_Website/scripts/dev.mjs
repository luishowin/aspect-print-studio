// Live server: rebuilds when a source file changes, then refreshes the browser.
import { execFile } from "node:child_process";
import { watch } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(new URL("..", import.meta.url)));
const dist = join(root, "dist");
const port = Number(process.env.PORT) || 5500;
const types = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8" };
const browsers = new Set();

// Each build runs in its own process, so edited templates are always picked up.
const build = () =>
  new Promise((done) =>
    execFile(process.execPath, [join(root, "scripts/build.mjs")], (error, stdout, stderr) => {
      process.stdout.write(stdout);
      process.stderr.write(stderr);
      done(!error);
    }),
  );

let building = false, again = false, timer;
async function rebuild() {
  if (building) return void (again = true);
  building = true;
  do {
    again = false;
    if ((await build()) && !again) for (const res of browsers) res.write("data: reload\n\n");
  } while (again);
  building = false;
}
const changed = () => { clearTimeout(timer); timer = setTimeout(rebuild, 120); };

async function find(pathname) {
  const file = resolve(join(dist, pathname, pathname.endsWith("/") ? "index.html" : ""));
  if (!file.startsWith(dist + sep)) return null;
  // A rebuild replaces dist, so wait briefly before calling a file missing.
  for (let tries = building ? 20 : 1; tries > 0; tries--) {
    try { return { body: await readFile(file), type: types[extname(file)] ?? "application/octet-stream" }; } catch { if (tries > 1) await new Promise((r) => setTimeout(r, 100)); }
  }
  return null;
}

const server = createServer(async (req, res) => {
  let pathname;
  try { pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname); } catch { return res.writeHead(400).end(); }
  if (pathname === "/__live") {
    res.writeHead(200, { "Content-Type": "text/event-stream", "Cache-Control": "no-store" }).write("retry: 500\n\n");
    browsers.add(res);
    return req.on("close", () => browsers.delete(res));
  }
  const found = await find(pathname);
  const { body, type } = found ?? { body: (await find("/404.html"))?.body ?? "Not found", type: types[".html"] };
  res.writeHead(found ? 200 : 404, { "Content-Type": type, "Cache-Control": "no-store" });
  res.end(type === types[".html"] ? String(body).replace("</body>", '<script>new EventSource("/__live").onmessage=()=>location.reload()</script></body>') : body);
});

if (!(await build())) process.exit(1);
for (const folder of ["content", "templates", "public", "artwork", "scripts"]) watch(join(root, folder), { recursive: true }, changed);
watch(join(root, "../04_Products"), changed);
server.on("error", (error) => { console.error(error.code === "EADDRINUSE" ? `Port ${port} is busy. Try PORT=5501 npm run dev` : error); process.exit(1); });
server.listen(port, "127.0.0.1", () => console.log(`Live at http://localhost:${port}`));
