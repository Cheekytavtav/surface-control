const { app, BrowserWindow, dialog } = require("electron");
const path = require("node:path");
const crypto = require("node:crypto");

let localServer;
let mainWindow;

async function createWindow() {
  const userData = app.getPath("userData");
  process.env.SURFACE_CONTROL_DATA_DIR = userData;
  process.env.SURFACE_CONTROL_TOKEN = crypto.randomBytes(32).toString("hex");

  const { startServer } = require("./server");
  const started = await startServer({ port:0 });
  localServer = started.server;

  mainWindow = new BrowserWindow({
    width: 1440,
    height: 960,
    minWidth: 900,
    minHeight: 650,
    show: false,
    backgroundColor: "#0a101b",
    title: "Surface Control",
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.once("ready-to-show", () => mainWindow.show());
  mainWindow.on("closed", () => { mainWindow = null; });
  await mainWindow.loadURL("http://127.0.0.1:" + started.port + "/?token=" + encodeURIComponent(started.token));
}

app.whenReady().then(createWindow).catch(async error => {
  await dialog.showMessageBox({ type:"error", title:"Surface Control couldn't start", message:error.message });
  app.quit();
});

app.on("before-quit", () => {
  if (localServer) localServer.close();
});
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});
