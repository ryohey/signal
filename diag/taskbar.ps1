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
  if ($old) { return $(if ($re -match "signal") { ,@(632, 748) } else { ,@(680, 748) }) }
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
  [In]::Glide(400, 560)
  if ($shift) { [In]::KeyDown(0x10) }
  [In]::Glide($p[0], $p[1])
  [In]::Hover(700); Shot "$label-over"
  [In]::Hover(2500); Shot "$label-hover3s"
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
if (-not (Bar)) {
  Get-Process | Where-Object MainWindowTitle | ForEach-Object { Log "  $($_.Name) '$($_.MainWindowTitle)'" }
  Get-Process WWAHost, CloudExperienceHost*, UserOOBEBroker, FirstLogonAnim -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
  Start-Sleep 3
  if (-not (Get-Process explorer -ErrorAction SilentlyContinue)) { Start-Process explorer.exe }
  Start-Sleep 12
}
(New-Object -ComObject Shell.Application).MinimizeAll(); Start-Sleep 2
Shot "start"
Try- "taskbar" { if (-not (Bar)) { throw "no taskbar" }; foreach ($e in (Bar).FindAll($S::Descendants, $all)) { Log "  $($e.Current.ClassName) '$($e.Current.Name)' $($e.Current.BoundingRectangle)" } }

Try- "association" {
  $ids = (Get-Item "HKCU:\Software\Classes\.mid\OpenWithProgids").Property; Log "progids: $ids"
  foreach ($k in "HKLM:\Software\Classes\.mid", "HKCU:\Software\Classes\.mid") { if (Test-Path $k) { Log "$k default '$((Get-Item $k).GetValue(''))' type '$((Get-Item $k).GetValue('Content Type'))'" } }
  $id = $ids | Where-Object { $_ -like "AppX*" } | Select-Object -First 1
  [Sh]::Open("$dir\aaa.mid", $id)
  Log "started with file: $(Wait-Title signal 'aaa.mid' 40) '$(Titles signal)'"; Shot "started-with-file"
  [Sh]::Open("$dir\bbb.mid", $id)
  Log "running, opened: $(Wait-Title signal 'bbb.mid' 20) '$(Titles signal)' count $(@(Get-Process signal | Where-Object MainWindowTitle).Count)"
}
Try- "pin signal" { Pin "^signal" "signal-pin" }
Try- "running: hover, then drop on the button" { DropOnButton "ccc.mid" "^signal" "running-drop"; Log "titles '$(Titles signal)' front '$([In]::Front())'" }
Try- "running with shift" { [In]::Key(0x1B); DropOnButton "ddd.mid" "^signal" "running-shift" -shift; Log "titles '$(Titles signal)'" }
Try- "running: hover, then drop in the window" {
  [In]::Key(0x1B); Folder; Pick "eee.mid"; $p = Center (Find-Button "^signal")
  [In]::Glide(400, 560); [In]::Glide($p[0], $p[1]); [In]::Hover(3500); Log "window seen while hovering '$([In]::At(500, 400))'"; Shot "window-hover"
  [In]::Glide(500, 400); [In]::Hover(600); Shot "window-over"; [In]::Up()
  Log "opened: $(Wait-Title signal 'eee.mid' 10) '$(Titles signal)'"; Shot "window-after"
}
Try- "recent files" { Menu "^signal" "signal-recent"; [In]::Key(0x1B) }
Quit signal
Try- "pinned" { DropOnButton "fff.mid" "^signal" "pinned-drop"; Log "titles '$(Titles signal)'" ; [In]::Key(0x1B); Menu "^signal" "pinned-drop"; [In]::Key(0x1B) }
Quit signal
Try- "pinned with shift" { DropOnButton "aaa.mid" "^signal" "pinned-shift" -shift; Log "opened $(Wait-Title signal 'aaa.mid' 15) titles '$(Titles signal)'" }
Quit signal
Try- "pinned, a file it does not open" { DropOnButton "note.txt" "^signal" "pinned-txt"; [In]::Key(0x1B) }
Quit signal
Try- "notepad" { Start-Process notepad.exe; Start-Sleep 5; Pin "Notepad" "notepad-pin"; DropOnButton "note.txt" "Notepad" "notepad-running"; Log "titles '$(Titles notepad)'"; Quit notepad
  [In]::Key(0x1B); DropOnButton "note.txt" "Notepad" "notepad-pinned"; Log "titles '$(Titles notepad)'"; Quit notepad
  [In]::Key(0x1B); DropOnButton "note.txt" "Notepad" "notepad-shift" -shift; Log "titles '$(Titles notepad)'" }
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
