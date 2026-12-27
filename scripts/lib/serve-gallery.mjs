// Shared preamble of the real-Chrome check scripts (donor-only, not shipped):
// a static server over a built gallery dir, the local-Chrome launcher and the case runner.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright-core";

export const CHROME =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

const MIME = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
};

// Serves `dir` on a free port. Returns { url: "http://localhost:<port>", close }.
export async function serveDir(dir) {
  const root = path.resolve(dir);
  const server = http.createServer((req, res) => {
    const p = path.join(root, req.url === "/" ? "index.html" : decodeURIComponent(req.url.split("?")[0]));
    if (!p.startsWith(root + path.sep) || !fs.existsSync(p) || !fs.statSync(p).isFile()) return res.writeHead(404).end();
    res.writeHead(200, { "content-type": MIME[path.extname(p)] ?? "application/octet-stream" }).end(fs.readFileSync(p));
  });
  await new Promise((r) => server.listen(0, r));
  return { url: `http://localhost:${server.address().port}`, close: () => server.close() };
}

export const launchChrome = () => chromium.launch({ executablePath: CHROME });

export const failures = [];
let done = 0;

// One case of a check script: runs it and prints its progress line. `run` returns
// { ok, warn?, detail? }; a throw fails the case. `total` is the case list's length.
export async function runCase({ label, run }, total) {
  let r;
  try {
    r = await run();
  } catch (e) {
    r = { ok: false, detail: e.message.split("\n")[0] };
  }
  const detail = !r.detail ? "" : r.detail.startsWith("\n") ? r.detail : `: ${r.detail}`;
  console.log(`[${new Date().toTimeString().slice(0, 8)}] ${++done}/${total} ${r.ok ? (r.warn ? "warn" : "ok  ") : "FAIL"} ${label}${detail}`);
  if (!r.ok) failures.push(label);
}

// Summary line and exit code.
export function finish(total) {
  console.log(failures.length ? `FAILED: ${failures.length}/${total} (${failures.join(", ")})` : `PASSED: ${total}/${total}`);
  process.exit(failures.length ? 1 : 0);
}
