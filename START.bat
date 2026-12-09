@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  if exist "%USERPROFILE%\Downloads\node-v26.13.1-win-x64\node-v26.13.1-win-x64\node.exe" (
    set "PATH=%USERPROFILE%\Downloads\node-v26.13.1-win-x64\node-v26.13.1-win-x64;%PATH%"
  ) else (
    echo Node.js was not found. Expected it in your Downloads folder.
    echo Check that node.exe is inside node-v26.13.1-win-x64\node-v26.13.1-win-x64.
    pause
    exit /b 1
  )
)
node server.js
pause
