param([int]$Target, [long]$Created, [string]$Action)
$ErrorActionPreference = 'Stop'
$p = Get-CimInstance Win32_Process -Filter "ProcessId=$Target"
if (!$p) { 'gone'; exit }
$ms = ([DateTimeOffset]$p.CreationDate).ToUnixTimeMilliseconds()
if (!$Created -or $Created -ne $ms) { 'changed'; exit }
if ($Action -eq 'tree') { taskkill.exe /PID $Target /T /F; exit $LASTEXITCODE }
if ($Action -eq 'single') { taskkill.exe /PID $Target /F; exit $LASTEXITCODE }
'verified'
