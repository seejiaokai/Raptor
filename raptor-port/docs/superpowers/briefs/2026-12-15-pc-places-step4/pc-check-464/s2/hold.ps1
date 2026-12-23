param([string]$Path)
$ErrorActionPreference = 'Stop'
$handle = [IO.File]::Open($Path, 'Open', 'Read', 'None')
try {
  Write-Output 'LOCKED'
  Start-Sleep -Seconds 10
} finally { $handle.Dispose() }
Write-Output 'UNLOCKED'
