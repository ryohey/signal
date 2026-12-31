# Makes the msix package. The Store signs it again with its own certificate, so
# a throwaway certificate is enough here.
$ErrorActionPreference = "Stop"
$PSNativeCommandUseErrorActionPreference = $true
Set-Location (Join-Path $PSScriptRoot "..")

npm ci --prefix scripts/generate-appx-manifest
npm start --prefix scripts/generate-appx-manifest

$cert = New-SelfSignedCertificate -Type CodeSigningCert `
  -Subject $env:WINDOWS_PUBLISHER -CertStoreLocation Cert:\CurrentUser\My
$env:WINDOWS_CERTIFICATE_PASSWORD = [guid]::NewGuid().ToString()
$env:WINDOWS_CERTIFICATE_NAME = Join-Path ([IO.Path]::GetTempPath()) "signal-store.pfx"
Export-PfxCertificate -Cert $cert -FilePath $env:WINDOWS_CERTIFICATE_NAME `
  -Password (ConvertTo-SecureString $env:WINDOWS_CERTIFICATE_PASSWORD -AsPlainText -Force) | Out-Null

npx electron-forge make --arch=x64 --platform=win32

$msix = @(Get-ChildItem out/make -Recurse -Filter *.msix)
if ($msix.Count -ne 1) { throw "Expected one msix, found $($msix.Count)" }

# Windows does not read these files, see forge.config.js
$zip = [IO.Compression.ZipFile]::OpenRead($msix[0].FullName)
$ignored = $zip.Entries.FullName -like "resources.*.pri"
$zip.Dispose()
if ($ignored) { throw "The icons for scaled displays are left out: $ignored" }

Copy-Item $msix[0].FullName out/signal.msix
Write-Host "Created out/signal.msix ($([math]::Round($msix[0].Length / 1MB)) MB)"
