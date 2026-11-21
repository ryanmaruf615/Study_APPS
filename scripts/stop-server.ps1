# Stops the running Field Theory Study Hub server (it will start again at next login if autostart is installed).
# First end the keep-running.ps1 watchdog, otherwise it would start the server again after 5 s.
Get-CimInstance Win32_Process -Filter "Name = 'powershell.exe'" |
  Where-Object { $_.CommandLine -and $_.CommandLine.Contains('keep-running.ps1') } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force; Write-Host "Stopped watchdog (PID $($_.ProcessId))" }
$ids =@(Get-NetTCPConnection -LocalPort 3030 -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique)
$root = Split-Path -Parent $PSScriptRoot
$ids += Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" |
  Where-Object { $_.CommandLine -and $_.CommandLine.Contains($root) -and $_.CommandLine.Contains('server.js') } |
  Select-Object -ExpandProperty ProcessId
$ids = $ids | Where-Object { $_ } | Sort-Object -Unique
if (-not $ids) { Write-Host 'Server is not running.'; return }
foreach ($id in $ids) {
  $p = Get-Process -Id $id -ErrorAction SilentlyContinue
  if ($p -and $p.ProcessName -eq 'node') { Stop-Process -Id $id -Force; Write-Host "Stopped server (PID $id)" }
}
