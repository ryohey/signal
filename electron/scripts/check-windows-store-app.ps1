# Installs the package that make-windows-store.ps1 made, starts it, and opens a
# MIDI file with it. Trusts the throwaway certificate on this machine, so only
# run it on CI.
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")

$cert = Get-ChildItem Cert:\CurrentUser\My |
  Where-Object Subject -eq $env:WINDOWS_PUBLISHER |
  Select-Object -First 1
$file = Join-Path ([IO.Path]::GetTempPath()) "signal-store.cer"
Export-Certificate -Cert $cert -FilePath $file | Out-Null
Import-Certificate -FilePath $file -CertStoreLocation Cert:\LocalMachine\TrustedPeople | Out-Null

Add-AppxPackage out/signal.msix
$package = Get-AppxPackage $env:WINDOWS_PACKAGE_IDENTITY_NAME
Start-Process "shell:AppsFolder\$($package.PackageFamilyName)!electron"

function Wait-Title($title) {
  foreach ($i in 1..30) {
    Start-Sleep 1
    $titles = Get-Process signal -ErrorAction SilentlyContinue | ForEach-Object MainWindowTitle
    if ($titles -contains $title) { return }
  }
  throw "The installed app does not show '$title'. Titles: $titles"
}

Wait-Title "New song - signal"
Write-Host "The installed app started"

# Opens a file with the program of a ProgID, as "Open with" of Explorer does.
# Start-Process can only take the default program.
Add-Type -TypeDefinition @"
using System; using System.ComponentModel; using System.Runtime.InteropServices;
public static class Shell {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
  struct ExecuteInfo {
    public int cbSize, fMask; public IntPtr hwnd;
    public string lpVerb, lpFile, lpParameters, lpDirectory; public int nShow;
    public IntPtr hInstApp, lpIDList; public string lpClass; public IntPtr hkeyClass;
    public int dwHotKey; public IntPtr hIcon, hProcess;
  }
  [DllImport("shell32.dll", CharSet = CharSet.Unicode, SetLastError = true)]
  static extern bool ShellExecuteEx(ref ExecuteInfo info);
  public static void OpenWith(string file, string progId) {
    var info = new ExecuteInfo { fMask = 1 /* SEE_MASK_CLASSNAME */, lpFile = file, lpClass = progId, nShow = 1 };
    info.cbSize = Marshal.SizeOf(info);
    if (!ShellExecuteEx(ref info)) throw new Win32Exception();
  }
}
"@

foreach ($extension in ".mid", ".midi") {
  $progId = (Get-Item "HKCU:\Software\Classes\$extension\OpenWithProgids").Property |
    Where-Object { $_ -like "AppX*" } |
    Select-Object -First 1
  if (!$progId) { throw "Windows does not offer the app for $extension files" }
  $song = Join-Path (Join-Path (Get-Location) "out") "a song$extension"
  Copy-Item ../packages/core/testdata/tracks.mid $song
  [Shell]::OpenWith($song, $progId)
  Wait-Title "$song - signal"
  Write-Host "The installed app opened a $extension file"
}
