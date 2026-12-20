param([long]$Since, [string]$Dir, [int]$Recorder, [long]$Deadline)
$ErrorActionPreference = 'Stop'
$utf = [Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding = $utf
function NowMs { [DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds() }
function Add-Row($name, $row) {
  [IO.File]::AppendAllText("$Dir/$name.jsonl", ($row | ConvertTo-Json -Compress -Depth 5) + "`n", $utf)
}
# Register even between samples. A command gone before capture never authorises a stop.
$index = 0
function Register-Roots {
  while (Test-Path -LiteralPath "$Dir/root-${script:index}.json") {
    $r = [IO.File]::ReadAllText("$Dir/root-${script:index}.json", $utf) | ConvertFrom-Json
    try {
      $p = Get-Process -Id $r.pid -ErrorAction Stop
      $ms = ([DateTimeOffset]$p.StartTime).ToUnixTimeMilliseconds()
    } catch { $ms = $null }
    if ($ms -lt $Since -or $ms -gt $r.t) { $ms = $null }
    Add-Row registry @{tag=$r.tag; pid=$r.pid; created=$ms; kind=$r.kind; t=$r.t}
    $script:index++
  }
}
$seen = @{}
do {
  $at = NowMs
  $listening = @(Get-NetTCPConnection -State Listen |
    Where-Object { $_.LocalPort -eq 4173 -or ($_.LocalPort -ge 4300 -and $_.LocalPort -le 4649) } |
    Sort-Object LocalPort,LocalAddress,OwningProcess)
  $created = @{}
  $rows = @(foreach ($p in Get-CimInstance Win32_Process -Property ProcessId,ParentProcessId,CreationDate,Name,CommandLine) {
    if (!$p.CreationDate) { continue }
    $born = ([DateTimeOffset]$p.CreationDate).ToUnixTimeMilliseconds()
    $created[$p.ProcessId] = $born
    if ($p.ProcessId -eq $PID -or ($Recorder -and $p.ParentProcessId -eq $Recorder)) { continue }
    if ($born -ge $Since) {
      @{pid=$p.ProcessId; ppid=$p.ParentProcessId; name=$p.Name; cmd=$p.CommandLine; createdMs=$born}
    }
  })
  $t = NowMs
  $ports = @(foreach ($l in $listening) {
    $address = $l.LocalAddress
    if ($address.Contains(':')) { $address = "[$address]" }
    [ordered]@{endpoint="${address}:$($l.LocalPort)"; port=$l.LocalPort; pid=$l.OwningProcess; createdMs=$created[$l.OwningProcess]}
  })
  if (!$Dir) { @{t=$t; rows=$rows; ports=$ports} | ConvertTo-Json -Compress -Depth 5; exit }
  Register-Roots
  $active = @{}
  foreach ($r in $rows) { $active["$($r.pid)"] = $r.createdMs }
  foreach ($id in $seen.Keys) {
    if ($seen[$id] -ne $active[$id]) { Add-Row census @{type='GONE'; t=$t; pid=[int]$id} }
  }
  foreach ($r in $rows) {
    if ($seen["$($r.pid)"] -ne $r.createdMs) { Add-Row census ($r + @{t=$t; type='BORN'}) }
  }
  $seen = $active
  # Keep the endpoint strings for the preview gate, and record changes of owner too.
  $reading = ConvertTo-Json -InputObject $ports -Compress
  if ($last -ne $reading) {
    $last = $reading
    Add-Row listen @{t=$t; ports=@(foreach ($l in $ports) { $l.endpoint }); owners=$ports}
  }
  Add-Row census @{type='TICK'; t=$t; n=$rows.Count}
  while ((NowMs) -lt ($at+1000) -and !(Test-Path -LiteralPath "$Dir/STOP")) {
    Start-Sleep -Milliseconds 50
    Register-Roots
  }
} while ((NowMs) -lt $Deadline -and !(Test-Path -LiteralPath "$Dir/STOP"))
Register-Roots
