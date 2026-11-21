@echo off
rem Removes the login autostart and stops the hub. Your files are not deleted.
title Field Theory Study Hub - uninstall
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\uninstall-autostart.ps1"
pause
