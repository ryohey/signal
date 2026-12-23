# Hides the console of the CI runner. The desktop checks press real keys, and
# a Ctrl+C that ends up in that console stops the whole job.
$ErrorActionPreference = "Stop"

Add-Type @"
using System;
using System.Runtime.InteropServices;
using System.Text;
public class Consoles {
  delegate bool Visit(IntPtr window, IntPtr extra);
  [DllImport("user32.dll")] static extern bool EnumWindows(Visit visit, IntPtr extra);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr window);
  [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr window, int command);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr window, StringBuilder name, int size);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr window, StringBuilder text, int size);
  public static void Hide() {
    EnumWindows((window, extra) => {
      if (!IsWindowVisible(window)) return true;
      var name = new StringBuilder(256);
      var text = new StringBuilder(256);
      GetClassName(window, name, 256);
      GetWindowText(window, text, 256);
      var isConsole = name.ToString() == "ConsoleWindowClass" || name.ToString().StartsWith("CASCADIA");
      if (isConsole) ShowWindow(window, 0);
      Console.WriteLine((isConsole ? "hidden  " : "visible ") + name + " " + text);
      return true;
    }, IntPtr.Zero);
  }
}
"@
[Consoles]::Hide()
