# ctrlc.ps1 <pid> [break] — send Ctrl-C (or Ctrl-Break) to the console that process runs in,
# exactly as a key press in that window reaches every program attached to it. Plain file.
param([int]$TargetPid, [string]$Kind = 'c')
Add-Type -Namespace Trial -Name Con -MemberDefinition @'
[DllImport("kernel32.dll", SetLastError=true)] public static extern bool FreeConsole();
[DllImport("kernel32.dll", SetLastError=true)] public static extern bool AttachConsole(uint p);
[DllImport("kernel32.dll", SetLastError=true)] public static extern bool SetConsoleCtrlHandler(System.IntPtr h, bool add);
[DllImport("kernel32.dll", SetLastError=true)] public static extern bool GenerateConsoleCtrlEvent(uint e, uint g);
'@
$evt = if ($Kind -eq 'break') { 1 } else { 0 }
[Trial.Con]::FreeConsole() | Out-Null
if (-not [Trial.Con]::AttachConsole([uint32]$TargetPid)) { Write-Output "attach failed $([Runtime.InteropServices.Marshal]::GetLastWin32Error())"; exit 2 }
[Trial.Con]::SetConsoleCtrlHandler([IntPtr]::Zero, $true) | Out-Null
$ok = [Trial.Con]::GenerateConsoleCtrlEvent([uint32]$evt, 0)
Start-Sleep -Milliseconds 300
[Trial.Con]::FreeConsole() | Out-Null
Write-Output "sent $Kind to console of $TargetPid ok=$ok"
