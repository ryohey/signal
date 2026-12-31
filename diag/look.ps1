param([string]$Only = "")
$ErrorActionPreference = "Stop"
if ([Environment]::OSVersion.Version.Build -lt 22000) { Import-Module Appx -UseWindowsPowerShell -WarningAction SilentlyContinue }
$out = Join-Path $PSScriptRoot "out"
New-Item -ItemType Directory -Force $out | Out-Null
Set-Location (Join-Path $PSScriptRoot "../electron")
$log = "$out/log.txt"
$kit = Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\bin" -Directory -Filter "10.*" | Sort-Object { [version]$_.Name } -Descending | Where-Object { Test-Path "$($_.FullName)\x64\makepri.exe" } | Select-Object -First 1
$bin = "$($kit.FullName)\x64"
Add-Type -TypeDefinition (Get-Content -Raw (Join-Path $PSScriptRoot "Display.cs"))
[Display]::Aware()
Add-Type -TypeDefinition (Get-Content -Raw (Join-Path $PSScriptRoot "Shell.cs"))
Add-Type -AssemblyName System.Windows.Forms, System.Drawing

$cert = Get-ChildItem Cert:\CurrentUser\My | Where-Object Subject -eq $env:WINDOWS_PUBLISHER | Select-Object -First 1
Export-Certificate -Cert $cert -FilePath "$env:TEMP\c.cer" | Out-Null
Import-Certificate -FilePath "$env:TEMP\c.cer" -CertStoreLocation Cert:\LocalMachine\TrustedPeople | Out-Null

# The first-run page of this throwaway machine covers the desktop
New-Item "HKLM:\SOFTWARE\Policies\Microsoft\Windows\OOBE" -Force | Out-Null
Set-ItemProperty "HKLM:\SOFTWARE\Policies\Microsoft\Windows\OOBE" DisablePrivacyExperience 1 -Type DWord
Get-Process WWAHost, UserOOBEBroker, WebExperienceHostApp, SystemSettingsAdminFlows -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Get-Process | Where-Object { $_.SI -eq (Get-Process -Id $PID).SI } | ForEach-Object ProcessName | Sort-Object -Unique | Out-String -Width 200 | Add-Content $log
Set-ItemProperty "HKCU:\Control Panel\Desktop" WallPaper ""
Set-ItemProperty "HKCU:\Control Panel\Colors" Background "200 200 200"

New-Item "HKCU:\Software\Microsoft\Windows\CurrentVersion\Start" -Force -ErrorAction SilentlyContinue | Out-Null
Set-ItemProperty "HKCU:\Software\Microsoft\Windows\CurrentVersion\Start" AllAppsViewMode 2 -Type DWord
function Shot($name) {
  $b = [System.Windows.Forms.SystemInformation]::VirtualScreen
  $bmp = New-Object System.Drawing.Bitmap $b.Width, $b.Height
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.CopyFromScreen($b.Location, [System.Drawing.Point]::Empty, $b.Size)
  $bmp.Save("$out/$name.jpg", [System.Drawing.Imaging.ImageFormat]::Jpeg)
}
[Display]::Size(1920, 1080) | Add-Content $log
$sh = New-Object -ComObject Shell.Application
$ws = New-Object -ComObject WScript.Shell

Add-AppxPackage out/signal.msix
$l = $ws.CreateShortcut("$([Environment]::GetFolderPath('Desktop'))\0-real.lnk")
$l.TargetPath = "shell:AppsFolder\$((Get-AppxPackage signal-ci).PackageFamilyName)!electron"; $l.Save()
foreach ($v in "old", "main") {
  $un = "$env:TEMP\un-$v"
  & "$bin\makeappx.exe" unpack /p out/signal.msix /d $un /o | Out-Null
  Remove-Item "$un\AppxSignature.p7x", "$un\AppxBlockMap.xml", "$un\[[]Content_Types[]].xml" -ErrorAction SilentlyContinue
  Remove-Item -Recurse "$un\AppxMetadata" -ErrorAction SilentlyContinue
  $m = Get-Content -Raw "$un\AppxManifest.xml"
  $m = $m -replace 'Name="signal-ci"', "Name=`"signal-ci-$v`"" -replace '<DisplayName>signal</DisplayName>', "<DisplayName>0$v</DisplayName>" -replace 'DisplayName="signal"', "DisplayName=`"0$v`""
  if ($v -eq "old") {
    Remove-Item "$un\assets\*"; Copy-Item "$PSScriptRoot\old\*" "$un\assets"
    $m = $m -replace 'StoreLogo.png','SampleAppx.50x50.png' -replace '(?s)<uap:VisualElements.*?</uap:VisualElements>', '<uap:VisualElements BackgroundColor="transparent" DisplayName="0old" Square150x150Logo="assets\SampleAppx.150x150.png" Square44x44Logo="assets\SampleAppx.44x44.png" Description="MIDI Editor"><uap:DefaultTile Wide310x150Logo="assets\SampleAppx.310x150.png" /></uap:VisualElements>'
  }
  Set-Content "$un\AppxManifest.xml" $m
  Get-ChildItem $un -Filter *.pri | ForEach-Object { "real $($_.Name) $($_.Length)" } | Add-Content $log
  Remove-Item "$un\*.pri", "$un\priconfig.xml"
  & "$bin\makepri.exe" createconfig /cf "$un\priconfig.xml" /dq en-US /o | Out-Null
  if ($v -eq "fixed") {
    [xml]$c = Get-Content -Raw "$un\priconfig.xml"
    $c.resources.RemoveChild($c.resources.packaging) | Out-Null
    $c.Save("$un\priconfig.xml")
  }
  if ($v -ne "old") { & "$bin\makepri.exe" new /pr $un /cf "$un\priconfig.xml" /mn "$un\AppxManifest.xml" /of "$un\resources.pri" /o | Out-Null }
  Get-ChildItem $un -Filter *.pri | ForEach-Object { "$v $($_.Name) $($_.Length)" } | Add-Content $log
  & "$bin\makeappx.exe" pack /d $un /p "$env:TEMP\$v.msix" /o | Out-Null
  & "$bin\signtool.exe" sign /fd SHA256 /sha1 $cert.Thumbprint "$env:TEMP\$v.msix" | Out-Null
  try { Add-AppxPackage "$env:TEMP\$v.msix" } catch { "$v install: $_" | Add-Content $log }
  $aumid = "$((Get-AppxPackage signal-ci-$v).PackageFamilyName)!electron"
  $l = $ws.CreateShortcut("$([Environment]::GetFolderPath('Desktop'))\0-$v.lnk")
  $l.TargetPath = "shell:AppsFolder\$aumid"; $l.Save()
}
foreach ($scale in 100, 125, 150) {
  [Display]::Scale($scale) | Add-Content $log
  Get-Process explorer, StartMenuExperienceHost | Stop-Process -Force; Start-Sleep 6
  if (-not (Get-Process explorer -ErrorAction SilentlyContinue)) { Start-Process explorer; Start-Sleep 4 }
  try {
    foreach ($v in "main") {
      Start-Process "shell:AppsFolder\$((Get-AppxPackage signal-ci-$v).PackageFamilyName)!electron"; Start-Sleep 5
    }
    Shot "$scale-0-main"; Get-Process signal | Stop-Process -Force; Start-Sleep 2
    Start-Process "shell:AppsFolder\$((Get-AppxPackage signal-ci).PackageFamilyName)!electron"; Start-Sleep 5
    Shot "$scale-1-windows"
    [Shell32X]::AltTab($true); Start-Sleep 2; Shot "$scale-2-alttab"; [Shell32X]::AltTab($false); Start-Sleep 1
    $sh.MinimizeAll(); Start-Sleep 2; Shot "$scale-3-desktop"
    [Shell32X]::Key(0x5B); Start-Sleep 4; Shot "$scale-4-start"

    [Shell32X]::Key(0x1B); Start-Sleep 1; [Shell32X]::Key(0x1B); Start-Sleep 1
    Start-Process "ms-settings:appsfeatures"; Start-Sleep 9
    [Shell32X]::Wheel(600, 700, -300); Start-Sleep 3; Shot "$scale-6-settings"
    Get-Process SystemSettings, signal -ErrorAction SilentlyContinue | Stop-Process -Force
  } catch { "$scale $_" | Add-Content $log }
}
exit 0
