@echo off
rem Stops the running hub. It starts again at the next login if autostart is installed.
title Field Theory Study Hub - stop
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\stop-server.ps1"
pause
