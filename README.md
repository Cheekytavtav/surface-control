# Surface Control

A local Windows desktop-control prototype with a screen preview and explicitly confirmed mouse/keyboard actions.

## Requirements
- Windows 10 or 11
- Node.js 20 or newer
- Windows PowerShell 5.1
- Permission to run local scripts and capture/control the screen

## Start
1. Download or clone this repository and extract it into a folder.
2. Run `START.bat` (or run `node server.js` from the folder).
3. Open `http://127.0.0.1:8765` in a browser on the same computer.
4. Copy the one-time access token printed in the terminal into the dashboard.

The server binds only to `127.0.0.1` and generates a fresh token every time it starts. Controls start paused. Enable them in the dashboard and confirm each action. Press Ctrl+C in the terminal to shut down the server.

## Current features
- Capture and display the primary screen
- Click at screen coordinates
- Type up to 500 characters
- Press a small allowlist of navigation keys
- Scroll up or down
- Pause controls

## Safety and limitations
- This is a prototype, not a secure remote-access product.
- It does **not** connect to ChatGPT or any cloud service.
- It does not run arbitrary terminal commands, browse files, send messages, or delete files.
- Do not expose the server to your network or change the host binding.
- Only use it on a computer you own or are authorised to control.
- If this is a school-managed device, get permission from the school or a parent/guardian first. Do not bypass school security or script restrictions.
- If PowerShell helpers are blocked by device policy, stop and ask the administrator rather than bypassing that policy.
