const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

const HOST = "127.0.0.1";
const PORT = 8765;
const ROOT = __dirname;
const LOCAL = path.join(ROOT, ".local");
const KEY_FILE = path.join(LOCAL, "openai-api-key.txt");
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
function readBody(req, limit = 8 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let body = "", size = 0, failed = false;
    req.on("data", chunk => {
      size += chunk.length;
      if (size > limit) { failed = true; reject(new Error("Request too large")); req.destroy(); return; }
      body += chunk.toString("utf8");
    });
    req.on("end", () => {
      if (failed) return;
      try { resolve(JSON.parse(body || "{}")); } catch { reject(new Error("Invalid JSON")); }
    });
    req.on("error", reject);
  });
}
function getApiKey() {
  if (!fs.existsSync(KEY_FILE)) return "";
  return fs.readFileSync(KEY_FILE, "utf8").trim();
}
function extractText(data) {
  if (typeof data.output_text === "string") return data.output_text;
  const parts = [];
  for (const item of (data.output || [])) {
    for (const content of (item.content || [])) {
      if (content.type === "output_text" && content.text) parts.push(content.text);
    }
  }
  return parts.join("\n");
}
async function askOpenAI(question, image) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error("OpenAI API key not set. Add it to .local/openai-api-key.txt, then restart Surface Control.");
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "gpt-4.1-mini",
      store: false,
      input: [{
        role: "user",
        content: [
          { type: "input_text", text: question || "Describe what is visible on this screen and suggest the next safe step." },
          { type: "input_image", image_url: image, detail: "high" }
        ]
      }]
    })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.error && data.error.message ? data.error.message : "OpenAI API request failed (" + response.status + ")";
    throw new Error(detail);
  }
  return extractText(data) || "The AI returned no text. Try asking a more specific question.";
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
        const body = await readBody(req, 8192);
        paused = body.paused !== false;
        return send(res, 200, { paused });
      }
      if (req.method === "POST" && req.url === "/api/ask") {
        const body = await readBody(req);
        if (typeof body.question !== "string" || body.question.length > 1000) return send(res, 400, { error:"Question must be 1,000 characters or fewer." });
        if (typeof body.image !== "string" || !/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(body.image)) return send(res, 400, { error:"Share your screen first so the AI has an image to inspect." });
        if (body.image.length > 7 * 1024 * 1024) return send(res, 413, { error:"Screenshot is too large. Try sharing a smaller window or display." });
        const answer = await askOpenAI(body.question, body.image);
        return send(res, 200, { answer });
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
