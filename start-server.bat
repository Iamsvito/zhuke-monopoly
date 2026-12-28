@echo off
cd /d "%~dp0"
title Zhuke Monopoly Server
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Node.js is required. The download page will open now.
  echo   Install it, then run this file again.
  echo.
  start "" https://nodejs.org/
  pause
  exit /b 1
)
node server\server.js --open %*
pause
