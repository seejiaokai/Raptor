# runner.ps1 — first program in a check console. Clears the "ignore Ctrl-C" flag this window
# inherited from the hidden shell that opened it (a window he opens has it clear), then runs
# inconsole.mjs, which the programs it starts inherit. Arguments are passed through.
Add-Type -Namespace Trial -Name Run -MemberDefinition @'
[DllImport("kernel32.dll")] public static extern bool SetConsoleCtrlHandler(System.IntPtr h, bool add);
'@
[Trial.Run]::SetConsoleCtrlHandler([IntPtr]::Zero, $false) | Out-Null
& $args[0] $args[1..($args.Length - 1)]
