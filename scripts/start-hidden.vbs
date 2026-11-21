' Starts the Field Theory Study Hub server in the background (no console window).
' Used by the Windows Startup shortcut created by install-autostart.ps1.
' Runs keep-running.ps1, which restarts the server automatically if it ever stops or crashes.
Option Explicit
Dim shell, fso, ps1
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

ps1 = fso.GetParentFolderName(WScript.ScriptFullName) & "\keep-running.ps1"
shell.CurrentDirectory = fso.GetParentFolderName(fso.GetParentFolderName(WScript.ScriptFullName))
' 0 = hidden window, False = don't wait
shell.Run "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File """ & ps1 & """", 0, False
