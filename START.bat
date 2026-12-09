@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  if exist "%USERPROFILE%\Downloads\node-v26.13.1-win-x64\node.exe" (
    set "PATH=%USERPROFILE%\Downloads\node-v26.13.1-win-x64;%PATH%"
  ) else (
    echo Node.js was not found. Install or ask an administrator for Node.js 20 or newer.
    pause
    exit /b 1
  )
)
node server.js
pause
