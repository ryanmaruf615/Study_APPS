@echo off
rem Runs the hub in this window only (no autostart). Close the window or press Ctrl+C to stop.
title Field Theory Study Hub - http://localhost:3030
cd /d "%~dp0"
set "NODE=node"
where node >nul 2>nul || set "NODE=%ProgramFiles%\nodejs\node.exe"
start "" "http://localhost:3030"
"%NODE%" server.js
pause
