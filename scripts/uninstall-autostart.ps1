# Removes the login autostart and stops the server.
$lnkPath = Join-Path ([Environment]::GetFolderPath('Startup')) 'Field Theory Study Hub.lnk'
if (Test-Path $lnkPath) { Remove-Item $lnkPath; Write-Host 'Autostart removed.' } else { Write-Host 'Autostart was not installed.' }
& (Join-Path $PSScriptRoot 'stop-server.ps1')
