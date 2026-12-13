using System;
using System.Runtime.InteropServices;
public static class CheckTree {
  [DllImport("kernel32.dll")] static extern IntPtr CreateJobObject(IntPtr attr, string name);
  [DllImport("kernel32.dll")] static extern bool SetInformationJobObject(IntPtr job,int kind,IntPtr data,int size);
  [DllImport("kernel32.dll")] static extern bool AssignProcessToJobObject(IntPtr job,IntPtr process);
  [DllImport("kernel32.dll")] static extern bool QueryInformationJobObject(IntPtr job,int kind,IntPtr data,int size,IntPtr length);
  static IntPtr job;
  public static void Begin() {
    job = CreateJobObject(IntPtr.Zero,null);
    // JOBOBJECT_EXTENDED_LIMIT_INFORMATION, BasicLimitInformation.LimitFlags
    int size = IntPtr.Size == 8 ? 144 : 112;
    IntPtr p = Marshal.AllocHGlobal(size);
    try {
      Marshal.Copy(new byte[size],0,p,size);
      Marshal.WriteInt32(p,16,0x2000);
      if (!SetInformationJobObject(job,9,p,size) ||
          !AssignProcessToJobObject(job,System.Diagnostics.Process.GetCurrentProcess().Handle))
        throw new Exception("Cannot supervise the PC command. No work started.");
    } finally { Marshal.FreeHGlobal(p); }
  }
  public static void Wait() {
    // JOBOBJECT_BASIC_ACCOUNTING_INFORMATION.ActiveProcesses
    IntPtr p = Marshal.AllocHGlobal(48);
    try {
      while (QueryInformationJobObject(job,1,p,48,IntPtr.Zero) && Marshal.ReadInt32(p,40)>1)
        System.Threading.Thread.Sleep(50);
    } finally { Marshal.FreeHGlobal(p); }
  }
  public static int Main() {
    if (Console.ReadLine() != "start") return 1;
    Begin();
    var info = new System.Diagnostics.ProcessStartInfo {
      UseShellExecute = false,
      FileName = Environment.GetEnvironmentVariable("RAPTOR_PC_EXE"),
      Arguments = Environment.GetEnvironmentVariable("RAPTOR_PC_ARGS")
    };
    info.EnvironmentVariables.Remove("RAPTOR_PC_EXE");
    info.EnvironmentVariables.Remove("RAPTOR_PC_ARGS");
    using (var command = System.Diagnostics.Process.Start(info)) {
      command.WaitForExit();
      Wait();
      return command.ExitCode;
    }
  }
}
