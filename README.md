# Surface Control

A local Windows screen-sharing dashboard with a free manual handoff to your existing ChatGPT conversation.

## Requirements
- Windows 10 or 11
- Node.js 20 or newer
- A browser that supports screen sharing

## Start
1. Download the latest ZIP from GitHub and extract it into a folder.
2. Run `START.bat`.
3. Open `http://127.0.0.1:8765` in a browser on the same computer.
4. Copy the one-time access token printed in the terminal into the dashboard.
5. Click **Share screen** and choose the screen or window you want to share.

## Free ChatGPT handoff (no API key)
1. In the dashboard, describe what you want ChatGPT to help with.
2. Click **Prepare screenshot for ChatGPT**.
3. The screenshot downloads as `surface-control-screen.jpg`, and the prompt is copied to your clipboard.
4. Return to your existing ChatGPT conversation, attach the downloaded screenshot, and paste the prompt.
5. ChatGPT will inspect the screenshot and give you steps. You carry them out on your computer.

This uses your existing ChatGPT conversation and does not require a second AI, API key, or subscription upgrade. It is a manual handoff, not a live connection or remote-control feature.

## Optional OpenAI API assistant
The separate **Optional API assistant** panel uses the OpenAI API, which is billed separately from ChatGPT subscriptions. It is not required for the free handoff.

1. Have a parent or guardian help create and manage the API account, key and spending controls.
2. In the project folder, create a folder named `.local`.
3. Inside `.local`, create a text file named `openai-api-key.txt`.
4. Paste the API key into that file and save it. Do not commit or share this file.
5. Restart `START.bat`, reconnect with the new one-time token, and share your screen.

The key is read only by the local Node server and is not sent to the browser. The `.local` folder is excluded by `.gitignore`. Screen images and questions are sent to OpenAI when you click **Ask API assistant**. Do not share screens containing passwords, private messages, personal information or confidential school material.

## Current features and limitations
- Local dashboard protected by a one-time token
- Browser-based screen sharing
- Free screenshot download and prompt-copy handoff to your existing ChatGPT conversation
- Optional separately billed OpenAI visual question answering
- No mouse/keyboard execution in this prototype
- This is not a live ChatGPT connector or secure remote-access product.
- The server binds only to `127.0.0.1`; do not expose it to your network.
- Do not bypass school security or script restrictions. Ask the school administrator and a parent/guardian before adding computer-control capabilities to a school-managed device.
- Press Ctrl+C in the terminal to stop the server.
