# Makes the Field Theory Study Hub start automatically (hidden) every time you log in to Windows,
# and starts it right now. Afterwards just open http://localhost:3030
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$vbs = Join-Path $PSScriptRoot 'start-hidden.vbs'
$startup = [Environment]::GetFolderPath('Startup')
$lnkPath = Join-Path $startup 'Field Theory Study Hub.lnk'

$wsh = New-Object -ComObject WScript.Shell
$lnk = $wsh.CreateShortcut($lnkPath)
$lnk.TargetPath = "$env:SystemRoot\System32\wscript.exe"
$lnk.Arguments = "`"$vbs`""
$lnk.WorkingDirectory = $root
$lnk.Description = 'Field Theory Study Hub (http://localhost:3030)'
$lnk.Save()
Write-Host "Autostart installed: $lnkPath"

# Start now if it isn't already running.
$running = $false
try { $running = (Invoke-WebRequest -UseBasicParsing -TimeoutSec 2 'http://127.0.0.1:3030/health').StatusCode -eq 200 } catch {}
if ($running) {
  Write-Host 'Server is already running at http://localhost:3030'
} else {
  Start-Process -FilePath "$env:SystemRoot\System32\wscript.exe" -ArgumentList "`"$vbs`""
  Start-Sleep -Seconds 2
  Write-Host 'Server started at http://localhost:3030'
}
