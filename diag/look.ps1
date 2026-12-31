$ErrorActionPreference = "Stop"
$out = Join-Path $PSScriptRoot "out"
New-Item -ItemType Directory -Force $out | Out-Null
Set-Location (Join-Path $PSScriptRoot "../electron")
[Environment]::OSVersion | Out-String | Set-Content "$out/os.txt"
(Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion") | Select-Object ProductName, DisplayVersion, CurrentBuild, UBR | Out-String | Add-Content "$out/os.txt"

$kit = Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\bin" -Directory -Filter "10.*" | Sort-Object { [version]$_.Name } -Descending | Where-Object { Test-Path "$($_.FullName)\x64\makepri.exe" } | Select-Object -First 1
$bin = "$($kit.FullName)\x64"
"kit $bin" | Add-Content "$out/os.txt"
Remove-Item -Recurse -Force "$env:TEMP\un" -ErrorAction SilentlyContinue
& "$bin\makeappx.exe" unpack /p out/signal.msix /d "$env:TEMP\un" /o | Out-Null
Get-ChildItem "$env:TEMP\un" -Recurse -File | ForEach-Object { "$($_.Length)`t$($_.FullName.Substring("$env:TEMP\un".Length))" } | Set-Content "$out/files.txt"
Copy-Item "$env:TEMP\un\AppxManifest.xml" "$out/"
Copy-Item "$env:TEMP\un\priconfig.xml" "$out/" -ErrorAction SilentlyContinue
Get-ChildItem "$env:TEMP\un" -Filter *.pri | ForEach-Object {
  & "$bin\makepri.exe" dump /if $_.FullName /of "$out/$($_.Name).xml" /dt detailed /o | Out-Null
}

$cert = Get-ChildItem Cert:\CurrentUser\My | Where-Object Subject -eq $env:WINDOWS_PUBLISHER | Select-Object -First 1
Export-Certificate -Cert $cert -FilePath "$env:TEMP\c.cer" | Out-Null
Import-Certificate -FilePath "$env:TEMP\c.cer" -CertStoreLocation Cert:\LocalMachine\TrustedPeople | Out-Null
Get-AppxPackage signal-ci | Remove-AppxPackage
Add-AppxPackage out/signal.msix
$aumid = "$((Get-AppxPackage signal-ci).PackageFamilyName)!electron"

Add-Type -AssemblyName System.Windows.Forms, System.Drawing
$src = Get-Content -Raw (Join-Path $PSScriptRoot "Shell.cs")
Add-Type -TypeDefinition $src
foreach ($s in 16,20,24,30,32,36,40,44,48,60,64,72,96,128,256) {
  foreach ($f in @{n="icon";v=4}, @{n="default";v=0}) {
    try { [Shell32X]::Save("shell:AppsFolder\$aumid", $s, $f.v, "$out/$($f.n)-$s.raw") } catch { "$s $($f.n) $_" | Add-Content "$out/err.txt" }
  }
}

function Shot($name) {
  $b = [System.Windows.Forms.SystemInformation]::VirtualScreen
  $bmp = New-Object System.Drawing.Bitmap $b.Width, $b.Height
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.CopyFromScreen($b.Location, [System.Drawing.Point]::Empty, $b.Size)
  $bmp.Save("$out/$name.png")
}
try {
  Get-Process explorer -ErrorAction SilentlyContinue | Out-String | Add-Content "$out/os.txt"
  Shot "0-before"
  # a shortcut on the desktop, as dragging it from the Start menu makes
  $sh = New-Object -ComObject Shell.Application
  $item = $sh.NameSpace("shell:AppsFolder").ParseName($aumid)
  $ws = New-Object -ComObject WScript.Shell
  $item.Verbs() | ForEach-Object { $_.Name } | Add-Content "$out/os.txt"
  Start-Process "shell:AppsFolder\$aumid"
  Start-Sleep 12
  Shot "1-running"
  [Shell32X]::Key(0x5B); Start-Sleep 4; Shot "2-start"
  [System.Windows.Forms.SendKeys]::SendWait("signal"); Start-Sleep 6; Shot "3-search"
  [Shell32X]::Key(0x1B); Start-Sleep 1; [Shell32X]::Key(0x1B); Start-Sleep 1
  Start-Process explorer.exe "shell:AppsFolder"; Start-Sleep 6; Shot "4-apps"
  [Shell32X]::AltTab($true); Start-Sleep 2; Shot "5-alttab"; [Shell32X]::AltTab($false)
} catch { "$_" | Add-Content "$out/err.txt" }
exit 0
