using System; using System.IO; using System.Runtime.InteropServices;
public static class Shell32X {
  [StructLayout(LayoutKind.Sequential)] public struct SIZE { public int cx, cy; }
  [ComImport, Guid("bcc18b79-ba16-442f-80c4-8a59c30c463b"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)]
  public interface IShellItemImageFactory { [PreserveSig] int GetImage(SIZE size, int flags, out IntPtr hbm); }
  [DllImport("shell32.dll", CharSet = CharSet.Unicode, PreserveSig = false)]
  static extern void SHCreateItemFromParsingName(string path, IntPtr pbc, [MarshalAs(UnmanagedType.LPStruct)] Guid riid, [MarshalAs(UnmanagedType.Interface)] out IShellItemImageFactory item);
  [StructLayout(LayoutKind.Sequential)] struct BITMAP { public int type, w, h, wb; public short planes, bpp; public IntPtr bits; }
  [DllImport("gdi32.dll")] static extern int GetObject(IntPtr h, int c, out BITMAP b);
  [DllImport("gdi32.dll")] static extern int GetBitmapBits(IntPtr h, int c, byte[] b);
  [DllImport("user32.dll")] static extern void keybd_event(byte vk, byte scan, int flags, IntPtr extra);
  // width, height and the bytes of the picture (BGRA)
  public static void Save(string name, int size, int flags, string file) {
    IShellItemImageFactory f; SHCreateItemFromParsingName(name, IntPtr.Zero, typeof(IShellItemImageFactory).GUID, out f);
    IntPtr h; int hr = f.GetImage(new SIZE { cx = size, cy = size }, flags, out h);
    if (hr != 0) throw new Exception("GetImage " + hr.ToString("x"));
    BITMAP b; GetObject(h, Marshal.SizeOf(typeof(BITMAP)), out b);
    var d = new byte[b.wb * b.h]; GetBitmapBits(h, d.Length, d);
    using (var w = new BinaryWriter(File.Create(file))) { w.Write(b.w); w.Write(b.h); w.Write((int)b.bpp); w.Write(d); }
  }
  [DllImport("user32.dll")] static extern bool SetCursorPos(int x, int y);
  [DllImport("user32.dll")] static extern void mouse_event(int f, int x, int y, int d, IntPtr e);
  public static void Wheel(int x, int y, int d) { SetCursorPos(x, y); for (int i = 0; i < Math.Abs(d) / 120; i++) { mouse_event(0x800, 0, 0, d < 0 ? -120 : 120, IntPtr.Zero); System.Threading.Thread.Sleep(80); } }
  public static void Key(byte k) { keybd_event(k, 0, 0, IntPtr.Zero); keybd_event(k, 0, 2, IntPtr.Zero); }
  public static void AltTab(bool down) {
    if (down) { keybd_event(0x12, 0, 0, IntPtr.Zero); Key(0x09); } else keybd_event(0x12, 0, 2, IntPtr.Zero);
  }
}
