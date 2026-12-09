const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { spawn } = require("node:child_process");

const HOST = "127.0.0.1";
const PORT = 8765;
const ROOT = __dirname;
const LOCAL = path.join(ROOT, ".local");
fs.mkdirSync(LOCAL, { recursive: true });
const TOKEN = crypto.randomBytes(24).toString("hex");
let paused = true;

const mime = { ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".css":"text/css; charset=utf-8", ".png":"image/png" };
const files = { "/": "public/index.html", "/app.js": "public/app.js", "/styles.css": "public/styles.css" };

function send(res, status, data, type = "application/json; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type, "Cache-Control":"no-store", "X-Content-Type-Options":"nosniff", "Referrer-Policy":"no-referrer", "Content-Security-Policy":"default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'" });
  res.end(Buffer.isBuffer(data) ? data : (typeof data === "string" ? data : JSON.stringify(data)));
}
function authorised(req) {
  const value = req.headers.authorization || "";
  const supplied = value.startsWith("Bearer ") ? value.slice(7) : "";
  const a = Buffer.from(supplied), b = Buffer.from(TOKEN);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function localOrigin(req) {
  const origin = req.headers.origin;
  return !origin || origin === "http://127.0.0.1:" + PORT || origin === "http://localhost:" + PORT;
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", chunk => { body += chunk; if (body.length > 8192) reject(new Error("Request too large")); });
    req.on("end", () => { try { resolve(JSON.parse(body || "{}")); } catch { reject(new Error("Invalid JSON")); } });
    req.on("error", reject);
  });
}
function runPowerShell(script, input = "") {
  return new Promise((resolve, reject) => {
    const child = spawn("powershell.exe", ["-NoProfile", "-File", path.join(ROOT, script)], { cwd: ROOT, windowsHide: true });
    let out = "", err = "";
    child.stdout.on("data", d => out += d.toString());
    child.stderr.on("data", d => err += d.toString());
    child.on("error", reject);
    child.on("close", code => code === 0 ? resolve(out.trim()) : reject(new Error(err.trim() || "PowerShell helper failed")));
    if (input) child.stdin.write(input);
    child.stdin.end();
  });
}

const server = http.createServer(async (req, res) => {
  try {
    if (!localOrigin(req)) return send(res, 403, { error:"Origin not allowed" });
    if (req.method === "GET" && files[req.url]) {
      const p = path.join(ROOT, files[req.url]);
      return send(res, 200, fs.readFileSync(p), mime[path.extname(p)] || "application/octet-stream");
    }
    if (req.url.startsWith("/api/")) {
      if (!authorised(req)) return send(res, 401, { error:"Enter the local access token" });
      if (req.method === "GET" && req.url === "/api/state") return send(res, 200, { paused, host:HOST, port:PORT });
      if (req.method === "POST" && req.url === "/api/pause") {
        const body = await readBody(req);
        paused = body.paused !== false;
        return send(res, 200, { paused });
      }
      if (req.method === "GET" && req.url === "/api/screenshot") {
        await runPowerShell("scripts/screenshot.ps1");
        const shot = path.join(LOCAL, "screen.png");
        return send(res, 200, fs.readFileSync(shot), "image/png");
      }
      if (req.method === "POST" && req.url === "/api/action") {
        if (paused) return send(res, 423, { error:"Controls are paused" });
        const body = await readBody(req);
        const allowed = ["click", "type", "key", "scroll"];
        if (!allowed.includes(body.action)) return send(res, 400, { error:"Action not allowed" });
        await runPowerShell("scripts/action.ps1", JSON.stringify(body));
        return send(res, 200, { ok:true });
      }
      return send(res, 404, { error:"Not found" });
    }
    return send(res, 404, { error:"Not found" });
  } catch (e) {
    return send(res, 500, { error:e.message || "Server error" });
  }
});
server.listen(PORT, HOST, () => {
  console.log("");
  console.log("SURFACE CONTROL is running at http://" + HOST + ":" + PORT);
  console.log("Local access token (paste into the dashboard): " + TOKEN);
  console.log("Controls start PAUSED. Press Ctrl+C here to shut down.");
  console.log("");
});
