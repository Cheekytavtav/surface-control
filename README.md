# Surface Control

A local Windows desktop application for sharing a screen and handing screenshots to your existing ChatGPT conversation.

## Windows desktop installer
The GitHub Actions workflow builds a Windows installer automatically after relevant changes reach `main`.

1. Open the repository's **Actions** tab.
2. Select **Build Surface Control for Windows**.
3. Open the latest successful run.
4. Download the `Surface-Control-Windows-Installer` artifact.
5. Extract the downloaded artifact ZIP and run the installer.
6. Search Windows for **Surface Control** and pin it to Start if desired.

The installer creates a Start Menu shortcut. Launching the app starts its local server, generates a temporary access token internally, and connects the window automatically. You do not need to enter the token.

## Free ChatGPT handoff
1. Click **Share screen** and choose the screen or window.
2. Describe the task in **Work with ChatGPT for free**.
3. Click **Prepare screenshot for ChatGPT**.
4. Attach the downloaded screenshot to your existing ChatGPT conversation and paste the copied prompt.

This uses your existing ChatGPT conversation without a second AI, API key or subscription upgrade. It is a manual handoff, not a live connection or remote-control feature.

## Optional OpenAI API assistant
The optional API assistant uses the OpenAI API, billed separately from ChatGPT. It is not required for the free handoff. If configured, store the key in `openai-api-key.txt` in the app's user-data folder. In the installed Windows app this is the Electron user-data directory shown by Windows for Surface Control. Never commit API keys or share screenshots containing private information.

## Safety and limitations
- Screen sharing starts only after you choose it in the app.
- This prototype does not control the mouse or keyboard.
- The app's local server binds to loopback only and uses a fresh temporary access token each launch.
- Do not bypass school security or script restrictions. Ask the school administrator and a parent/guardian before adding computer-control capabilities to a school-managed device.
- Close the app to stop its local server.
