using System; using System.Drawing; using System.Runtime.InteropServices; using System.Text; using System.Threading;
public static class In {
  [DllImport("user32.dll")] static extern void mouse_event(int f, int x, int y, int d, IntPtr e);
  [DllImport("user32.dll")] static extern void keybd_event(byte vk, byte scan, int f, IntPtr e);
  [DllImport("user32.dll")] static extern int GetSystemMetrics(int i);
  [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] public static extern bool MoveWindow(IntPtr h, int x, int y, int w, int b, bool r);
  [DllImport("user32.dll")] public static extern bool ShowWindow(IntPtr h, int c);
  [DllImport("user32.dll")] public static extern bool SetForegroundWindow(IntPtr h);
  [StructLayout(LayoutKind.Sequential)] struct CI { public int size, flags; public IntPtr cur; public int x, y; }
  [DllImport("user32.dll")] static extern bool GetCursorInfo(ref CI c);
  [DllImport("user32.dll")] static extern bool DrawIcon(IntPtr dc, int x, int y, IntPtr i);
  public static string Front() { var s = new StringBuilder(300); GetWindowText(GetForegroundWindow(), s, 300); return s.ToString(); }
  [DllImport("user32.dll")] static extern IntPtr GetDC(IntPtr h);
  [DllImport("user32.dll")] static extern int ReleaseDC(IntPtr h, IntPtr dc);
  [DllImport("gdi32.dll")] static extern bool BitBlt(IntPtr d, int x, int y, int w, int h, IntPtr s, int sx, int sy, int op);
  static int cx, cy;
  public static void Move(int x, int y) {
    cx = x; cy = y;
    mouse_event(0x8001, (int)((x * 65536L) / GetSystemMetrics(0)) + 1, (int)((y * 65536L) / GetSystemMetrics(1)) + 1, 0, IntPtr.Zero);
  }
  public static void Glide(int x, int y) {
    int sx = cx, sy = cy;
    for (int i = 1; i <= 25; i++) { Move(sx + (x - sx) * i / 25, sy + (y - sy) * i / 25); Thread.Sleep(25); }
  }
  // stays there
  public static void Hover(int ms) { Thread.Sleep(ms); }
  [StructLayout(LayoutKind.Sequential)] struct PT { public int x, y; }
  [DllImport("user32.dll")] static extern IntPtr WindowFromPoint(PT p);
  [DllImport("user32.dll")] static extern IntPtr GetAncestor(IntPtr h, int f);
  // the title of the window that is seen at a point
  public static string At(int x, int y) { var s = new StringBuilder(300); GetWindowText(GetAncestor(WindowFromPoint(new PT { x = x, y = y }), 2), s, 300); return s.ToString(); }
  public static void Down() { mouse_event(2, 0, 0, 0, IntPtr.Zero); }
  public static void Up() { mouse_event(4, 0, 0, 0, IntPtr.Zero); }
  public static void Right() { mouse_event(8, 0, 0, 0, IntPtr.Zero); Thread.Sleep(80); mouse_event(16, 0, 0, 0, IntPtr.Zero); }
  public static void Click() { Down(); Thread.Sleep(80); Up(); }
  public static void KeyDown(byte k) { keybd_event(k, 0, 0, IntPtr.Zero); }
  public static void KeyUp(byte k) { keybd_event(k, 0, 2, IntPtr.Zero); }
  public static void Key(byte k) { KeyDown(k); Thread.Sleep(50); KeyUp(k); }
  public static void Shot(string file) {
    int w = GetSystemMetrics(0), h = GetSystemMetrics(1);
    using (var b = new Bitmap(w, h)) using (var g = Graphics.FromImage(b)) {
      var src = GetDC(IntPtr.Zero); var dst = g.GetHdc(); BitBlt(dst, 0, 0, w, h, src, 0, 0, 0x40CC0020); g.ReleaseHdc(dst); ReleaseDC(IntPtr.Zero, src);
      var c = new CI(); c.size = Marshal.SizeOf(typeof(CI));
      if (GetCursorInfo(ref c) && c.cur != IntPtr.Zero) { var dc = g.GetHdc(); DrawIcon(dc, c.x, c.y, c.cur); g.ReleaseHdc(dc); }
      b.Save(file);
    }
  }
}
public static class Sh {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)] struct SEI {
    public int cbSize; public int fMask; public IntPtr hwnd; public string lpVerb, lpFile, lpParameters, lpDirectory; public int nShow;
    public IntPtr hInstApp, lpIDList; public string lpClass; public IntPtr hkeyClass; public int dwHotKey; public IntPtr hIcon, hProcess; }
  [DllImport("shell32.dll", CharSet = CharSet.Unicode, SetLastError = true)] static extern bool ShellExecuteEx(ref SEI i);
  // opens a file with one of the programs of its type, as Open with does
  public static void Open(string file, string progId) {
    var i = new SEI(); i.cbSize = Marshal.SizeOf(typeof(SEI)); i.fMask = 1; i.lpFile = file; i.lpClass = progId; i.nShow = 1;
    if (!ShellExecuteEx(ref i)) throw new System.ComponentModel.Win32Exception();
  }
}
