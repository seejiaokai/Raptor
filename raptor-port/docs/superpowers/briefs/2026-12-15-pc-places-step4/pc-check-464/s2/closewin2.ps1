# closewin.ps1 <pid> — close the console window that program runs in, as its X button does
# (WM_CLOSE). Walks up the parents to the one Windows reports as owning the window.
param([int]$StartPid)
Add-Type -Namespace Trial -Name Win -MemberDefinition @'
[DllImport("user32.dll")] public static extern bool PostMessage(System.IntPtr h, uint m, System.IntPtr w, System.IntPtr l);
'@
$id = $StartPid
# S2 edit: wrapper, runner, conhost. Never climb past the two parents.
for ($i = 0; $i -le 2 -and $id; $i++) {
  $p = Get-Process -Id $id -ErrorAction SilentlyContinue
  if ($p -and $p.MainWindowHandle -ne 0) {
    [Trial.Win]::PostMessage($p.MainWindowHandle, 0x0010, [IntPtr]::Zero, [IntPtr]::Zero) | Out-Null
    Write-Output "closed window owned by $id"; exit 0
  }
  $id = (Get-CimInstance Win32_Process -Filter "ProcessId=$id").ParentProcessId
}
Write-Output "no window found from $StartPid"; exit 2
