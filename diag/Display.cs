using System; using System.Runtime.InteropServices;
public static class Display {
  [StructLayout(LayoutKind.Sequential)] public struct LUID { public uint Low; public int High; }
  [StructLayout(LayoutKind.Sequential)] struct Header { public int type; public int size; public LUID adapter; public uint id; }
  [StructLayout(LayoutKind.Sequential)] struct GetScale { public Header h; public int min, cur, max; }
  [StructLayout(LayoutKind.Sequential)] struct SetScale { public Header h; public int rel; }
  [DllImport("user32.dll")] static extern int GetDisplayConfigBufferSizes(int f, out int p, out int m);
  [DllImport("user32.dll")] static extern int QueryDisplayConfig(int f, ref int p, byte[] paths, ref int m, byte[] modes, IntPtr z);
  [DllImport("user32.dll")] static extern int DisplayConfigGetDeviceInfo(ref GetScale s);
  [DllImport("user32.dll")] static extern int DisplayConfigSetDeviceInfo(ref SetScale s);
  [DllImport("user32.dll", CharSet = CharSet.Ansi)] static extern bool EnumDisplaySettingsA(string d, int n, byte[] m);
  [DllImport("user32.dll", CharSet = CharSet.Ansi)] static extern int ChangeDisplaySettingsA(byte[] m, int f);
  [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr v);
  public static void Aware() { SetProcessDpiAwarenessContext(new IntPtr(-4)); }
  // DEVMODEA: dmSize at 36, dmFields at 40, width at 108, height at 112
  public static string Size(int w, int h) {
    var m = new byte[156]; BitConverter.GetBytes((short)156).CopyTo(m, 36);
    EnumDisplaySettingsA(null, -1, m);
    BitConverter.GetBytes(w).CopyTo(m, 108); BitConverter.GetBytes(h).CopyTo(m, 112);
    BitConverter.GetBytes(0x180000).CopyTo(m, 40);
    return "resolution " + ChangeDisplaySettingsA(m, 0);
  }
  static readonly int[] S = { 100, 125, 150, 175, 200, 225, 250, 300, 350, 400, 450, 500 };
  public static string Scale(int percent) {
    int p, m; GetDisplayConfigBufferSizes(2, out p, out m);
    var pb = new byte[p * 72]; var mb = new byte[m * 64];
    int q = QueryDisplayConfig(2, ref p, pb, ref m, mb, IntPtr.Zero);
    var id = new LUID { Low = BitConverter.ToUInt32(pb, 0), High = BitConverter.ToInt32(pb, 4) }; uint src = BitConverter.ToUInt32(pb, 8);
    var g = new GetScale(); g.h.type = -3; g.h.size = Marshal.SizeOf(typeof(GetScale)); g.h.adapter = id; g.h.id = src;
    int r = DisplayConfigGetDeviceInfo(ref g);
    var s = new SetScale(); s.h.type = -4; s.h.size = Marshal.SizeOf(typeof(SetScale)); s.h.adapter = id; s.h.id = src;
    s.rel = Array.IndexOf(S, percent) + g.min;   // min is the distance of 100% from the recommended scale
    int t = DisplayConfigSetDeviceInfo(ref s);
    return "scale " + percent + " query " + q + " get " + r + " range " + g.min + ".." + g.max + " cur " + g.cur + " set " + s.rel + " -> " + t;
  }
}
