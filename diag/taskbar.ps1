$ErrorActionPreference = "Stop"
$out = Join-Path $PSScriptRoot "out"
New-Item -ItemType Directory -Force $out | Out-Null
Set-Location (Join-Path $PSScriptRoot "../electron")
Add-Type -AssemblyName UIAutomationClient, UIAutomationTypes, System.Windows.Forms, System.Drawing
Add-Type -TypeDefinition (Get-Content -Raw "$PSScriptRoot/Input.cs") -ReferencedAssemblies System.Drawing
$A = [System.Windows.Automation.AutomationElement]
$S = [System.Windows.Automation.TreeScope]
$all = [System.Windows.Automation.Condition]::TrueCondition
function Log($t) { Write-Host $t; Add-Content "$out/log.txt" $t }
$script:n = 0
function Shot($name) { $script:n++; [In]::Shot(("$out/{0:d2}-$name.png" -f $script:n)) }
function Try-($name, [scriptblock]$b) { Log "== $name"; try { & $b } catch { Log "ERROR $name $_"; [In]::Up(); [In]::KeyUp(0x10); Shot "error" } }

$v = Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion"
Log "$($v.ProductName) $($v.DisplayVersion) $($v.CurrentBuild).$($v.UBR)"

$cert = Get-ChildItem Cert:\CurrentUser\My | Where-Object Subject -eq $env:WINDOWS_PUBLISHER | Select-Object -First 1
Export-Certificate -Cert $cert -FilePath "$env:TEMP\c.cer" | Out-Null
Import-Certificate -FilePath "$env:TEMP\c.cer" -CertStoreLocation Cert:\LocalMachine\TrustedPeople | Out-Null
Add-AppxPackage out/signal.msix
$aumid = "$((Get-AppxPackage signal-ci).PackageFamilyName)!electron"

$dir = "C:\songs"; New-Item -ItemType Directory -Force $dir | Out-Null
# one track with one note
$midi = [byte[]](0x4D,0x54,0x68,0x64,0,0,0,6,0,1,0,1,1,0xE0,0x4D,0x54,0x72,0x6B,0,0,0,13,0,0x90,60,100,0x83,0x60,0x80,60,0,0,0xFF,0x2F,0)
foreach ($f in "aaa","bbb","ccc","ddd","eee","fff") { [IO.File]::WriteAllBytes("$dir\$f.mid", $midi) }
"hello" | Set-Content "$dir\note.txt"
Set-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced HideFileExt 0

function Bar() { $A::RootElement.FindFirst($S::Children, (New-Object System.Windows.Automation.PropertyCondition($A::ClassNameProperty, "Shell_TrayWnd"))) }
$old = [int]$v.CurrentBuild -lt 22000
# UI Automation does not list the buttons of the older taskbar, so they are taken from their order
function Find-Button($re) {
  if ($old) { $x = [In]::FindSignal(730, 766); if ($x -lt 0) { return $null }; return ,@($x, 748) }
  foreach ($e in (Bar).FindAll($S::Descendants, $all)) {
    $c = $e.Current
    if ($c.Name -match $re -and $c.BoundingRectangle.Width -gt 0 -and $c.BoundingRectangle.Width -lt 100) { return $e }
  }
}
function Center($e) { if ($e -is [array]) { return $e }; $r = $e.Current.BoundingRectangle; @([int]($r.X + $r.Width/2), [int]($r.Y + $r.Height/2)) }
function Titles($p) { (Get-Process $p -ErrorAction SilentlyContinue | Where-Object MainWindowTitle | ForEach-Object MainWindowTitle) -join " | " }
function Wait-Title($p, $re, $sec) { foreach ($i in 1..$sec) { if ((Titles $p) -match $re) { return $true }; Start-Sleep 1 }; return $false }
function Find-Item($name) {
  $w = $A::RootElement.FindAll($S::Children, $all) | Where-Object { $_.Current.ClassName -eq "CabinetWClass" } | Select-Object -First 1
  if (-not $w) { throw "no explorer window" }
  $w.FindFirst($S::Descendants, (New-Object System.Windows.Automation.AndCondition(
    (New-Object System.Windows.Automation.PropertyCondition($A::NameProperty, $name)),
    (New-Object System.Windows.Automation.PropertyCondition($A::ControlTypeProperty, [System.Windows.Automation.ControlType]::ListItem)))))
}
function Folder() {
  $w = $A::RootElement.FindAll($S::Children, $all) | Where-Object { $_.Current.ClassName -eq "CabinetWClass" } | Select-Object -First 1
  if (-not $w) { Start-Process explorer.exe $dir; Start-Sleep 6; $w = $A::RootElement.FindAll($S::Children, $all) | Where-Object { $_.Current.ClassName -eq "CabinetWClass" } | Select-Object -First 1 }
  $h = [IntPtr]$w.Current.NativeWindowHandle
  [In]::ShowWindow($h, 9) | Out-Null
  [In]::MoveWindow($h, 0, 0, 760, 520, $true) | Out-Null
  # a click on its title bar brings it to the front
  [In]::Move(420, 8); Start-Sleep -Milliseconds 200; [In]::Click(); Start-Sleep 1
}
function Pick($file) {
  $i = Find-Item $file; if (-not $i) { throw "no item $file" }
  $r = $i.Current.BoundingRectangle
  [In]::Move([int]($r.X + 40), [int]($r.Y + $r.Height/2)); Start-Sleep -Milliseconds 300
  [In]::Down(); Start-Sleep -Milliseconds 300
}
# drags a file onto a button of the taskbar and lets it go there
function DropOnButton($file, $re, $label, [switch]$shift) {
  Folder
  Pick $file
  $b = Find-Button $re; if (-not $b) { [In]::Up(); throw "no button $re" }
  $p = Center $b
  if (!$old) { Log "button '$($b.Current.Name)' at $p" }
  [In]::Glide($p[0], 600)
  if ($shift) { [In]::KeyDown(0x10) }
  [In]::Glide($p[0], $p[1])
  [In]::Hover(700); Shot "$label-over"
  [In]::Wiggle(2500); Shot "$label-hover3s"
  Log "window seen while hovering: '$([In]::At(500, 400))'"
  [In]::Up(); Start-Sleep -Milliseconds 300
  if ($shift) { [In]::KeyUp(0x10) }
  Start-Sleep 7; Shot "$label-after"
}
function Menu($re, $label) {
  $b = Find-Button $re; if (-not $b) { throw "no button $re" }
  $p = Center $b; [In]::Move($p[0], $p[1]); Start-Sleep -Milliseconds 300; [In]::Right(); Start-Sleep 3; Shot "$label-menu"
}
function Pin($re, $label) {
  Menu $re $label
  $p = Center (Find-Button $re)
  [In]::Move($p[0] - 50, $(if ($old) { 674 } else { 657 })); Start-Sleep -Milliseconds 500; Shot "$label-choose"; [In]::Click()
  Start-Sleep 2; Shot "$label-done"
}
function Quit($p) { Get-Process $p -ErrorAction SilentlyContinue | ForEach-Object { $_.CloseMainWindow() | Out-Null }; Start-Sleep 3; Get-Process $p -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep 2 }

if (Get-Process CloudExperienceHost*, WWAHost, UserOOBEBroker, WebExperienceHost* -ErrorAction SilentlyContinue) { Log "first run is showing" }
New-Item -Force "HKLM:\SOFTWARE\Policies\Microsoft\Windows\OOBE" | Out-Null
Set-ItemProperty "HKLM:\SOFTWARE\Policies\Microsoft\Windows\OOBE" DisablePrivacyExperience 1
if (-not (Bar) -or (Get-Process WWAHost, UserOOBEBroker -ErrorAction SilentlyContinue)) {
  Get-Process | Where-Object MainWindowTitle | ForEach-Object { Log "  $($_.Name) '$($_.MainWindowTitle)'" }
  Get-Process WWAHost, CloudExperienceHost*, UserOOBEBroker, FirstLogonAnim -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
  Start-Sleep 3
  Get-Process explorer -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep 3
  if (-not (Get-Process explorer -ErrorAction SilentlyContinue)) { Start-Process explorer.exe }
  Start-Sleep 12
}
(New-Object -ComObject Shell.Application).MinimizeAll(); Start-Sleep 2
Shot "start"
Set-ItemProperty HKCU:\Software\Microsoft\Windows\CurrentVersion\Explorer\Advanced Start_TrackDocs 1
$id = $null
if (Test-Path "HKCU:\Software\Classes\.mid\OpenWithProgids") { $id = (Get-Item "HKCU:\Software\Classes\.mid\OpenWithProgids").Property | Where-Object { $_ -like "AppX*" } | Select-Object -First 1 }
Log "progid '$id'"
if ($id) { [Sh]::Open("$dir\aaa.mid", $id); Log "opened $(Wait-Title signal 'aaa.mid' 40)" } else { Start-Process "shell:AppsFolder\$aumid"; Wait-Title signal 'New song' 40 | Out-Null; Start-Sleep 2 }
Try- "pin signal" { Pin "^signal" "signal-pin" }
function Titled() { "titles '$(Titles signal)' wmp '$(Titles wmplayer)' '$(Titles setup_wm)'" }
function Reset() { [In]::Key(0x1B); Get-Process wmplayer, setup_wm -ErrorAction SilentlyContinue | Stop-Process -Force; Start-Sleep 1 }
function Round($r) {
  if (-not (Get-Process signal -ErrorAction SilentlyContinue)) { Start-Process "shell:AppsFolder\$aumid"; Wait-Title signal 'signal' 40 | Out-Null; Start-Sleep 2 }
  Try- "$r running" { DropOnButton "ccc.mid" "^signal" "$r-running"; Log (Titled); Reset }
  Try- "$r running shift" { DropOnButton "ddd.mid" "^signal" "$r-running-shift" -shift; Log (Titled); Reset }
  Quit signal
  Try- "$r pinned" { DropOnButton "bbb.mid" "^signal" "$r-pinned"; Log (Titled); Reset; Menu "^signal" "$r-pinned"; Reset }
  Quit signal
  Try- "$r pinned shift" { DropOnButton "fff.mid" "^signal" "$r-pinned-shift" -shift; Log "opened $(Wait-Title signal 'fff.mid' 8) $(Titled)"; Reset }
}
[Sh]::Open("$dir\bbb.mid", $id); Log "opened $(Wait-Title signal 'bbb.mid' 20)"
Try- "recent" { Menu "^signal" "recent"; [In]::Key(0x1B) }
if ($old) {
  Quit signal
  Try- "pinned" { DropOnButton "ccc.mid" "^signal" "pinned"; [In]::Key(0x1B); Menu "^signal" "pinned"
    # the only file in the list, above the name of the app
    $p = Center (Find-Button "^signal"); [In]::Move($p[0], 613); Start-Sleep -Milliseconds 500; Shot "pinned-choose"; [In]::Click()
    Log "file from the list opened: $(Wait-Title signal 'ccc.mid' 30) '$(Titles signal)'"; Shot "pinned-opened"
    Folder; $q = Find-Button "^signal" }
} else {
  Try- "notepad" { Start-Process notepad.exe; Start-Sleep 8; DropOnButton "note.txt" "Notepad" "notepad"; Log "titles '$(Titles notepad)'"
    Folder; Pick "note.txt"; $p = Center (Find-Button "Notepad"); [In]::Glide($p[0], 600); [In]::Glide($p[0], $p[1])
    foreach ($k in 1..5) { [In]::Wiggle(1000); Log "after $k s the window seen is '$([In]::At(500, 400))'" }; Shot "notepad-hover"; [In]::Key(0x1B); [In]::Up() }
}
$enc = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq "image/jpeg"
$q = New-Object System.Drawing.Imaging.EncoderParameters 1
$q.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), 45L
Write-Host "##[group]pictures"
foreach ($f in Get-ChildItem $out -Filter *.png | Sort-Object Name) {
  $b = New-Object System.Drawing.Bitmap $f.FullName; $m = New-Object IO.MemoryStream; $b.Save($m, $enc, $q)
  $t = [Convert]::ToBase64String($m.ToArray())
  for ($i = 0; $i -lt $t.Length; $i += 8000) { Write-Host "PIC $($f.BaseName) $($t.Substring($i, [Math]::Min(8000, $t.Length - $i)))" }
}
exit 0
