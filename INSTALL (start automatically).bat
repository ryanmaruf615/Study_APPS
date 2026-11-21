@echo off
rem Field Theory Study Hub - one-time setup.
rem Makes the hub start hidden at every Windows login and starts it now (http://localhost:3030).
title Field Theory Study Hub - install
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 if not exist "%ProgramFiles%\nodejs\node.exe" (
  echo.
  echo  Node.js is not installed on this PC.
  echo  1. Download the LTS version from https://nodejs.org and install it ^(default options^).
  echo  2. Then double-click this file again.
  echo.
  start "" "https://nodejs.org/en/download"
  pause
  exit /b 1
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\install-autostart.ps1"
if errorlevel 1 (
  echo.
  echo  Something went wrong - see the message above.
  pause
  exit /b 1
)

echo.
echo  Done. Opening http://localhost:3030 ...
timeout /t 2 >nul
start "" "http://localhost:3030"
pause
