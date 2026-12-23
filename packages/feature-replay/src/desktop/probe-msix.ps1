# The package for the Microsoft Store, installed the way the Store would.
New-Item -ItemType Directory -Force probe-shots | Out-Null
$cert = Get-ChildItem Cert:\CurrentUser\My | Where-Object Subject -eq "CN=signal-ci" | Select-Object -First 1
Export-Certificate -Cert $cert -FilePath $env:TEMP\s.cer | Out-Null
Import-Certificate -FilePath $env:TEMP\s.cer -CertStoreLocation Cert:\LocalMachine\TrustedPeople | Out-Null
Import-Certificate -FilePath $env:TEMP\s.cer -CertStoreLocation Cert:\LocalMachine\Root | Out-Null
(Get-AuthenticodeSignature electron/out/signal.msix).Status
Add-AppxPackage electron/out/signal.msix
$p = Get-AppxPackage signal-ci
$p | Format-List Name, Version, PackageFamilyName, Status
function Shot($n) { Add-Type -AssemblyName System.Windows.Forms, System.Drawing; $b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $i = New-Object System.Drawing.Bitmap $b.Width, $b.Height; [System.Drawing.Graphics]::FromImage($i).CopyFromScreen(0, 0, 0, 0, $i.Size); $i.Save("$PWD\probe-shots\msix-$n.png") }
Start-Process "shell:AppsFolder\$($p.PackageFamilyName)!electron"
Start-Sleep 15
Get-Process signal | Where-Object MainWindowTitle | Format-List MainWindowTitle, Path
Shot "start"
"file types of the package: " + (([xml](Get-Content "$($p.InstallLocation)\AppxManifest.xml")).Package.Applications.Application.Extensions | Out-String)
Start-Process "shell:AppsFolder\$($p.PackageFamilyName)!electron"
Start-Sleep 15
"after starting it a second time:"
Get-Process signal | Where-Object MainWindowTitle | ForEach-Object MainWindowTitle
Shot "second"
