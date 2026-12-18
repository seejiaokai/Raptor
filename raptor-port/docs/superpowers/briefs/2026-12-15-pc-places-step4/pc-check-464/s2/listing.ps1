$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
Get-ChildItem -Force -LiteralPath $HOME -Filter '.raptor-gates-lock*' | ForEach-Object { $_.FullName + ' ' + $_.Length + ' ' + $_.LastWriteTime.ToString('o'); if ($_.PSIsContainer) { Get-ChildItem -Force -Recurse -LiteralPath $_.FullName | ForEach-Object { '  ' + $_.FullName + ' ' + $_.Length + ' ' + $_.LastWriteTime.ToString('o') } } }
