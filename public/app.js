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
  $("ask").disabled = !token || !screenStream;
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
    message("Connected. Share your screen to ask the AI questions.");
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
    await video.play();
    $("placeholder").hidden = true;
    $("ask").disabled = false;
    screenStream.getVideoTracks()[0].addEventListener("ended", () => {
      video.srcObject = null; screenStream = null; $("placeholder").hidden = false;
      $("ask").disabled = true;
      message("Screen sharing stopped.");
    });
    message("Screen sharing active. Ask AI when you're ready.");
  } catch (e) { message(e.message || "Screen sharing was cancelled.", true); }
});
$("ask").addEventListener("click", async () => {
  const video = $("screenVideo");
  if (!screenStream || !video.videoWidth) return message("Share your screen first.", true);
  $("ask").disabled = true;
  $("answer").textContent = "Looking at your screen...";
  try {
    const scale = Math.min(1, 1280 / video.videoWidth, 900 / video.videoHeight);
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
    const image = canvas.toDataURL("image/jpeg", 0.72);
    const result = await request("/api/ask", {
      method:"POST",
      body:JSON.stringify({ question:$("question").value.trim(), image })
    });
    $("answer").textContent = result.answer;
  } catch (e) {
    $("answer").textContent = e.message;
  } finally {
    $("ask").disabled = !token || !screenStream;
  }
});
$("toggle").addEventListener("click", async () => {
  const next = !paused;
  if (next === false) return message("Mouse and keyboard actions are unavailable in this version. Keep controls paused.", true);
  try { const s = await request("/api/pause", { method:"POST", body:JSON.stringify({paused:true}) }); paused = s.paused; render(); message("Controls paused."); }
  catch(e) { message(e.message, true); }
});
async function act() { message("Mouse and keyboard actions are disabled. No Windows input helper has been approved.", true); }
$("click").addEventListener("click", act);
$("type").addEventListener("click", act);
$("press").addEventListener("click", act);
$("scrollBtn").addEventListener("click", act);
render();
