# Surface Control

A local Windows screen-sharing dashboard with an optional OpenAI screen assistant.

## Requirements
- Windows 10 or 11
- Node.js 20 or newer
- A browser that supports screen sharing

## Start
1. Download or clone this repository and extract it into a folder.
2. Run `START.bat`.
3. Open `http://127.0.0.1:8765` in a browser on the same computer.
4. Copy the one-time access token printed in the terminal into the dashboard.
5. Click **Share screen** and choose the screen or window you want to share.

## Enable the OpenAI screen assistant
The assistant uses the OpenAI API, which is billed separately from ChatGPT subscriptions.

1. Have a parent or guardian help create and manage the API account, key and spending controls.
2. In the project folder, create a folder named `.local`.
3. Inside `.local`, create a text file named `openai-api-key.txt`.
4. Paste the API key into that file and save it. Do not commit or share this file.
5. Restart `START.bat`, reconnect with the new one-time token, and share your screen.
6. Type a question in **Ask AI about your screen** and click **Ask AI**.

The key is read only by the local Node server and is not sent to the browser. The `.local` folder is excluded by `.gitignore`. Screen images and questions are sent to OpenAI when you click **Ask AI**. Do not share screens containing passwords, private messages, personal information or confidential school material.

## Current features
- Local dashboard protected by a one-time token
- Browser-based screen sharing
- Optional OpenAI visual question answering about a captured frame
- Pause state and a visible disabled state for Windows input controls

## Limitations and safety
- This is a prototype, not a secure remote-access product and not a ChatGPT conversation connector.
- The AI can inspect the screenshot and explain what it sees, but this version cannot move the mouse or type.
- Windows mouse/keyboard input remains disabled. Do not bypass school security or script restrictions. Ask the school administrator and a parent/guardian before adding computer-control capabilities to a school-managed device.
- API calls can incur charges. Set conservative spending controls and monitor usage.
- The server binds only to `127.0.0.1`; do not expose it to your network.
- Press Ctrl+C in the terminal to stop the server.
