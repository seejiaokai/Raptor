# ctrlc2.ps1 <pid> [break] — send two Ctrl-Cs (or one Ctrl-Break) to the console that process runs in,
# exactly as a key press in that window reaches every program attached to it. Plain file.
param([int]$TargetPid, [string]$Kind = 'c')
Add-Type -Namespace Trial -Name Con -MemberDefinition @'
[DllImport("kernel32.dll", SetLastError=true)] public static extern bool FreeConsole();
[DllImport("kernel32.dll", SetLastError=true)] public static extern bool AttachConsole(uint p);
[DllImport("kernel32.dll", SetLastError=true)] public static extern bool SetConsoleCtrlHandler(System.IntPtr h, bool add);
[DllImport("kernel32.dll", SetLastError=true)] public static extern bool GenerateConsoleCtrlEvent(uint e, uint g);
// The null handler ignores Ctrl-C only. Keep the Break callback rooted while attached.
private delegate bool Handler(uint kind);
private static readonly Handler consumeBreak = kind => kind == 1;
public static bool ProtectBreak() {
  return SetConsoleCtrlHandler(Marshal.GetFunctionPointerForDelegate(consumeBreak), true);
}
'@
$evt = if ($Kind -eq 'break') { 1 } else { 0 }
[Trial.Con]::FreeConsole() | Out-Null
if (-not [Trial.Con]::AttachConsole([uint32]$TargetPid)) { Write-Output "attach failed $([Runtime.InteropServices.Marshal]::GetLastWin32Error())"; exit 2 }
[Trial.Con]::SetConsoleCtrlHandler([IntPtr]::Zero, $true) | Out-Null
if ($evt -eq 1 -and -not [Trial.Con]::ProtectBreak()) { Write-Output 'break handler failed'; exit 2 }
$ok = [Trial.Con]::GenerateConsoleCtrlEvent([uint32]$evt, 0)
if ($evt -eq 0) {
  Start-Sleep -Milliseconds 200
  $again = [Trial.Con]::GenerateConsoleCtrlEvent([uint32]$evt, 0)
  Write-Output "second event ok=$again"
}
Start-Sleep -Milliseconds 300
[Trial.Con]::FreeConsole() | Out-Null
Write-Output "sent $Kind to console of $TargetPid ok=$ok"
