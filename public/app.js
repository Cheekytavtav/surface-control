const $ = id => document.getElementById(id);
let token = "";
let paused = true;
function headers() { return { "Content-Type":"application/json", "Authorization":"Bearer " + token }; }
function message(text, bad = false) { $("message").textContent = text; $("message").className = bad ? "message error" : "message"; }
function render() {
  $("status").textContent = paused ? "PAUSED" : "CONTROLS ENABLED";
  $("status").className = paused ? "status paused" : "status active";
  $("toggle").textContent = paused ? "Enable controls" : "Pause controls";
  ["refresh","toggle","click","type","press","scrollBtn"].forEach(id => $(id).disabled = !token);
}
async function request(url, options = {}) {
  const r = await fetch(url, { ...options, headers:{ ...headers(), ...(options.headers || {}) } });
  const type = r.headers.get("content-type") || "";
  if (!r.ok) { const d = type.includes("json") ? await r.json() : {}; throw new Error(d.error || "Request failed (" + r.status + ")"); }
  return type.includes("json") ? r.json() : r.blob();
}
$("connect").addEventListener("click", async () => {
  token = $("token").value.trim();
  if (!token) return message("Paste the token from the terminal first.", true);
  try {
    const s = await request("/api/state");
    paused = s.paused; render(); message("Connected. Controls remain paused until you enable them.");
    await capture();
  } catch (e) { token = ""; render(); message(e.message, true); }
});
async function capture() {
  const blob = await request("/api/screenshot");
  $("screenshot").src = URL.createObjectURL(blob);
  $("placeholder").hidden = true;
}
$("refresh").addEventListener("click", async () => { try { await capture(); message("Screen updated."); } catch(e) { message(e.message, true); } });
$("toggle").addEventListener("click", async () => {
  const next = !paused;
  if (next === false && !confirm("Enable mouse and keyboard controls? Actions will still require confirmation.")) return;
  try { const s = await request("/api/pause", { method:"POST", body:JSON.stringify({paused:next}) }); paused = s.paused; render(); message(paused ? "Controls paused." : "Controls enabled. Confirm each action before it runs."); }
  catch(e) { message(e.message, true); }
});
async function act(action, extra = {}) {
  if (paused) return message("Enable controls first.", true);
  if (!confirm("Run this " + action + " action on your computer?")) return;
  try { await request("/api/action", { method:"POST", body:JSON.stringify({action, ...extra}) }); message("Action sent."); }
  catch(e) { message(e.message, true); }
}
$("click").addEventListener("click", () => {
  const x = Number($("x").value), y = Number($("y").value);
  if (!Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0) return message("Enter valid non-negative X and Y coordinates.", true);
  act("click", {x,y});
});
$("type").addEventListener("click", () => {
  const text = $("typing").value;
  if (!text) return message("Enter some text first.", true);
  act("type", {text});
});
$("press").addEventListener("click", () => act("key", {key:$("key").value}));
$("scrollBtn").addEventListener("click", () => act("scroll", {amount:Number($("scroll").value)}));
render();
