param([string]$File)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms,System.Drawing
Add-Type -Namespace Trial -Name Display -MemberDefinition '[DllImport("user32.dll")] public static extern bool SetProcessDPIAware();'
[Trial.Display]::SetProcessDPIAware() | Out-Null
$r = [Windows.Forms.SystemInformation]::VirtualScreen
$b = [Drawing.Bitmap]::new($r.Width, $r.Height)
try {
  $g = [Drawing.Graphics]::FromImage($b)
  try { $g.CopyFromScreen($r.Location, [Drawing.Point]::Empty, $r.Size) }
  finally { $g.Dispose() }
  $b.Save($File, [Drawing.Imaging.ImageFormat]::Png)
} finally { $b.Dispose() }
