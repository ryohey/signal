# Installs the package that make-windows-store.ps1 made, and starts it. Trusts
# the throwaway certificate on this machine, so only run it on CI.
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

foreach ($i in 1..30) {
  Start-Sleep 1
  $titles = Get-Process signal -ErrorAction SilentlyContinue | ForEach-Object MainWindowTitle
  if ($titles -contains "New song - signal") {
    Write-Host "The installed app started"
    exit 0
  }
}
throw "The installed app did not start. Titles: $titles"
