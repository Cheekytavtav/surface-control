const $ = id => document.getElementById(id);
let token = new URLSearchParams(window.location.search).get("token") || "";
let paused = true;
let screenStream = null;
function headers() { return { "Content-Type":"application/json", "Authorization":"Bearer " + token }; }
function message(text, bad = false) { $("message").textContent = text; $("message").className = bad ? "message error" : "message"; }
function render() {
  $("status").textContent = paused ? "PAUSED" : "CONTROLS LOCKED";
  $("status").className = "status paused";
  $("toggle").textContent = "Controls locked";
  ["share","toggle","click","type","press","scrollBtn"].forEach(id => $(id).disabled = !token);
  $("ask").disabled = !token || !screenStream;
  $("handoff").disabled = !token || !screenStream;
}
async function request(url, options = {}) {
  const r = await fetch(url, { ...options, headers:{ ...headers(), ...(options.headers || {}) } });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Request failed (" + r.status + ")");
  return d;
}
function captureFrame() {
  const video = $("screenVideo");
  if (!screenStream || !video.videoWidth) throw new Error("Share your screen first.");
  const scale = Math.min(1, 1600 / video.videoWidth, 1100 / video.videoHeight);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
  canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
  canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
  return new Promise(resolve => canvas.toBlob(blob => resolve({blob, dataUrl:canvas.toDataURL("image/jpeg",0.82)}), "image/jpeg", 0.88));
}
$("connect").addEventListener("click", async () => {
  token = $("token").value.trim();
  if (!token) return message("Paste the token from the terminal first.", true);
  try {
    const s = await request("/api/state");
    paused = s.paused; render();
    message("Connected. Share your screen to prepare a free ChatGPT handoff.");
  } catch (e) { token = ""; render(); message(e.message, true); }
});
$("share").addEventListener("click", async () => {
  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia) throw new Error("This browser does not support screen sharing here.");
    if (screenStream) screenStream.getTracks().forEach(track => track.stop());
    screenStream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 10 }, audio: false });
    const video = $("screenVideo");
    video.srcObject = screenStream;
    await video.play();
    $("placeholder").hidden = true;
    render();
    screenStream.getVideoTracks()[0].addEventListener("ended", () => {
      video.srcObject = null; screenStream = null; $("placeholder").hidden = false;
      render(); $("handoffMessage").textContent = "Screen sharing stopped.";
      message("Screen sharing stopped.");
    });
    message("Screen sharing active. You can now prepare a screenshot for ChatGPT.");
    $("handoffMessage").textContent = "Ready. Describe the task, then prepare the screenshot.";
  } catch (e) { message(e.message || "Screen sharing was cancelled.", true); }
});
$("handoff").addEventListener("click", async () => {
  $("handoff").disabled = true;
  try {
    const {blob} = await captureFrame();
    if (!blob) throw new Error("Could not create the screenshot. Try sharing again.");
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "surface-control-screen.jpg";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    const task = $("task").value.trim() || "Please inspect this screenshot and tell me the safest useful next steps.";
    const prompt = "I am using my Surface Control app. Please inspect the attached screenshot of my Surface screen. My task: " + task + "\n\nPlease use what is visible in the screenshot, give clear numbered steps, and do not assume you can control my computer. If you need another screenshot or detail, ask for it.";
    try {
      await navigator.clipboard.writeText(prompt);
      $("handoffMessage").textContent = "Screenshot downloaded and ChatGPT prompt copied. Return to this conversation, attach surface-control-screen.jpg, and paste the prompt.";
    } catch {
      $("handoffMessage").textContent = "Screenshot downloaded. Copy this prompt and attach surface-control-screen.jpg in ChatGPT:\n" + prompt;
    }
  } catch (e) {
    $("handoffMessage").textContent = e.message;
  } finally { $("handoff").disabled = !token || !screenStream; }
});
$("ask").addEventListener("click", async () => {
  $("ask").disabled = true;
  $("answer").textContent = "Looking at your screen...";
  try {
    const {dataUrl} = await captureFrame();
    const result = await request("/api/ask", { method:"POST", body:JSON.stringify({ question:$("question").value.trim(), image:dataUrl }) });
    $("answer").textContent = result.answer;
  } catch (e) { $("answer").textContent = e.message; }
  finally { $("ask").disabled = !token || !screenStream; }
});
async function act() { message("Mouse and keyboard actions are intentionally disabled in this prototype.", true); }
$("toggle").addEventListener("click", act);
$("click").addEventListener("click", act);
$("type").addEventListener("click", act);
$("press").addEventListener("click", act);
$("scrollBtn").addEventListener("click", act);
render();

if (token) {
  const initialToken = token;
  $("token").value = "";
  history.replaceState({}, document.title, window.location.pathname);
  request("/api/state").then(s => {
    paused = s.paused;
    render();
    message("Connected automatically. Share your screen when ready.");
  }).catch(e => {
    token = "";
    render();
    message("Automatic connection failed: " + e.message, true);
  });
}
