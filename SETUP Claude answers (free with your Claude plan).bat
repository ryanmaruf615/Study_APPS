@echo off
rem Field Theory Study Hub - one-time setup for AI answers in the Ask window.
rem Installs Claude Code (Anthropic's official command-line tool) and signs it in with your Claude
rem subscription (Pro / Max). Questions then use your plan's normal usage - no API credits, no extra cost.
title Field Theory Study Hub - Claude answers setup
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Run "INSTALL (start automatically).bat" first.
  pause
  exit /b 1
)

set "CLAUDE=%APPDATA%\npm\claude.cmd"
if not exist "%CLAUDE%" (
  echo Installing Claude Code ...
  call npm.cmd install -g @anthropic-ai/claude-code --no-audit --no-fund
)
if not exist "%CLAUDE%" (
  echo.
  echo Claude Code could not be installed - see the messages above.
  pause
  exit /b 1
)
call "%CLAUDE%" --version

echo.
echo Signing in with your Claude SUBSCRIPTION (claude.ai account) - a browser window opens.
echo Do NOT choose "Anthropic Console" - that one is billed per use.
echo.
call "%CLAUDE%" auth login --claudeai
echo.
call "%CLAUDE%" auth status
echo.
echo Done. Open http://localhost:3030, click Ask and ask a question.
pause
