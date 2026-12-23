# Makes the appx package. The Store signs it again with its own certificate, so
# a throwaway certificate is enough here.
$ErrorActionPreference = "Stop"
$PSNativeCommandUseErrorActionPreference = $true
Set-Location (Join-Path $PSScriptRoot "..")

npm ci --prefix scripts/generate-appx-manifest
npm start --prefix scripts/generate-appx-manifest

$kit = Get-ChildItem "${env:ProgramFiles(x86)}\Windows Kits\10\bin\10.*\x64\makeappx.exe" |
  Sort-Object { [version]$_.Directory.Parent.Name } |
  Select-Object -Last 1
if (-not $kit) { throw "The Windows SDK was not found" }
$env:WINDOWS_KIT_PATH = $kit.DirectoryName

$cert = New-SelfSignedCertificate -Type CodeSigningCert `
  -Subject $env:WINDOWS_PUBLISHER -CertStoreLocation Cert:\CurrentUser\My
$env:WINDOWS_CERTIFICATE_PASSWORD = [guid]::NewGuid().ToString()
$env:WINDOWS_CERTIFICATE_NAME = Join-Path ([IO.Path]::GetTempPath()) "signal-store.pfx"
Export-PfxCertificate -Cert $cert -FilePath $env:WINDOWS_CERTIFICATE_NAME `
  -Password (ConvertTo-SecureString $env:WINDOWS_CERTIFICATE_PASSWORD -AsPlainText -Force) | Out-Null

npx electron-forge make --arch=x64 --platform=win32

$appx = @(Get-ChildItem out/make -Recurse -Filter *.appx)
if ($appx.Count -ne 1) { throw "Expected one appx, found $($appx.Count)" }
# msstore accepts only the .msix extension. The format is the same.
Copy-Item $appx[0].FullName out/signal.msix
Write-Host "Created out/signal.msix ($([math]::Round($appx[0].Length / 1MB)) MB)"
