const $ = id => document.getElementById(id);
let token = "";
let paused = true;
let screenStream = null;
function headers() { return { "Content-Type":"application/json", "Authorization":"Bearer " + token }; }
function message(text, bad = false) { $("message").textContent = text; $("message").className = bad ? "message error" : "message"; }
function render() {
  $("status").textContent = paused ? "PAUSED" : "CONTROLS ENABLED";
  $("status").className = paused ? "status paused" : "status active";
  $("toggle").textContent = paused ? "Enable controls" : "Pause controls";
  ["share","toggle","click","type","press","scrollBtn"].forEach(id => $(id).disabled = !token);
}
async function request(url, options = {}) {
  const r = await fetch(url, { ...options, headers:{ ...headers(), ...(options.headers || {}) } });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Request failed (" + r.status + ")");
  return d;
}
$("connect").addEventListener("click", async () => {
  token = $("token").value.trim();
  if (!token) return message("Paste the token from the terminal first.", true);
  try {
    const s = await request("/api/state");
    paused = s.paused; render();
    message("Connected. Screen sharing is started separately. Controls remain paused.");
  } catch (e) { token = ""; render(); message(e.message, true); }
});
$("share").addEventListener("click", async () => {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) {
      throw new Error("This browser does not support screen sharing here.");
    }
    if (screenStream) screenStream.getTracks().forEach(track => track.stop());
    screenStream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 10 }, audio: false });
    const video = $("screenVideo");
    video.srcObject = screenStream;
    $("placeholder").hidden = true;
    screenStream.getVideoTracks()[0].addEventListener("ended", () => {
      video.srcObject = null; screenStream = null; $("placeholder").hidden = false;
      message("Screen sharing stopped.");
    });
    message("Screen sharing active. The browser controls what is shared.");
  } catch (e) { message(e.message || "Screen sharing was cancelled.", true); }
});
$("toggle").addEventListener("click", async () => {
  const next = !paused;
  if (next === false) return message("Mouse and keyboard actions are unavailable in this browser-only version. Keep controls paused.", true);
  try { const s = await request("/api/pause", { method:"POST", body:JSON.stringify({paused:true}) }); paused = s.paused; render(); message("Controls paused."); }
  catch(e) { message(e.message, true); }
});
async function act() { message("Mouse and keyboard actions are disabled in this browser-only version. No Windows input helper has been approved.", true); }
$("click").addEventListener("click", act);
$("type").addEventListener("click", act);
$("press").addEventListener("click", act);
$("scrollBtn").addEventListener("click", act);
render();