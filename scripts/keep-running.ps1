# Keeps the Field Theory Study Hub running at http://localhost:3030 (started hidden by start-hidden.vbs).
# If node.exe stops or crashes, it is started again after 5 seconds.
# "STOP server.bat" ends this loop first, so a stop stays stopped until the next login.

$root = Split-Path -Parent $PSScriptRoot
$logDir = Join-Path $root 'logs'
$log = Join-Path $logDir 'server.log'
New-Item -ItemType Directory -Force $logDir | Out-Null
Set-Location $root

$node = Join-Path $env:ProgramFiles 'nodejs\node.exe'
if (-not (Test-Path $node)) { $node = 'node' }

while ($true) {
    # The hub is already being served (e.g. a manual "RUN once (window).bat"): check again later.
    if (Get-NetTCPConnection -LocalPort 3030 -State Listen -ErrorAction SilentlyContinue) { Start-Sleep -Seconds 30; continue }
    if ((Test-Path $log) -and (Get-Item $log).Length -gt 2MB) { Move-Item $log "$log.old" -Force }
    Add-Content -Path $log -Value "$(Get-Date -Format s)  starting server.js" -Encoding utf8
    & $node server.js 2>&1 | ForEach-Object { "$_" } | Out-File -FilePath $log -Append -Encoding utf8
    Add-Content -Path $log -Value "$(Get-Date -Format s)  server stopped (exit code $LASTEXITCODE), restarting in 5 s" -Encoding utf8
    Start-Sleep -Seconds 5
}
