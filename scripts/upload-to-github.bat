@echo off
rem Uploads (or updates) this project in the private GitHub repository ryanmaruf615/Study_APPS.
rem First run: creates the local git repository and pushes everything. Later runs: commits the changes and pushes them.
rem GitHub sign-in happens in the browser window that Git opens (Git Credential Manager) - only the first time.
cd /d "%~dp0.."

set "GIT=git"
where git >nul 2>nul || set "GIT=%ProgramFiles%\Git\cmd\git.exe"
if not exist "%GIT%" if exist "%LOCALAPPDATA%\Programs\Git\cmd\git.exe" set "GIT=%LOCALAPPDATA%\Programs\Git\cmd\git.exe"
"%GIT%" --version || (echo Git is not installed. & pause & exit /b 1)

if not exist ".git" (
  "%GIT%" init -b main
  "%GIT%" config user.name "ryanmaruf615"
  "%GIT%" config user.email "ryanmaruf615@users.noreply.github.com"
  "%GIT%" config core.autocrlf true
  "%GIT%" remote add origin https://github.com/ryanmaruf615/Study_APPS.git
)

"%GIT%" add -A
"%GIT%" commit -m "Field Theory Study Hub: update %date% %time%" || echo (nothing new to commit)
rem Get changes made on GitHub first (e.g. the website build), so the push is never rejected.
"%GIT%" pull --no-rebase --no-edit origin main || (echo. & echo Could not merge the changes from GitHub - ask for help before uploading again. & pause & exit /b 1)
"%GIT%" push -u origin main
echo.
echo Done. Check https://github.com/ryanmaruf615/Study_APPS
pause
