# Uploads out/signal.msix as a draft, checks its price, and then submits it for
# certification when STORE_AUTO_SUBMIT is "true".
$ErrorActionPreference = "Stop"
$PSNativeCommandUseErrorActionPreference = $true
Set-Location (Join-Path $PSScriptRoot "..")

$productId = $env:WINDOWS_STORE_PRODUCT_ID
$priceId = $env:WINDOWS_STORE_PRICE_ID
if (-not $productId -or $priceId -notmatch '^Tier\d+$') {
  throw "WINDOWS_STORE_PRODUCT_ID and a WINDOWS_STORE_PRICE_ID such as Tier1122 are required"
}

msstore reconfigure `
  --tenantId $env:PARTNER_CENTER_TENANT_ID `
  --sellerId $env:PARTNER_CENTER_SELLER_ID `
  --clientId $env:PARTNER_CENTER_CLIENT_ID `
  --clientSecret $env:PARTNER_CENTER_CLIENT_SECRET

msstore publish (Resolve-Path out/signal.msix).Path -id $productId --priceId $priceId --noCommit

# Do not print the whole submission: it contains a private upload URL.
$submission = msstore submission get $productId | Out-String | ConvertFrom-Json
$actual = $submission.Pricing.PriceId
if ($actual -ne $priceId) {
  throw "The draft price is '$actual', not '$priceId'. The draft was not submitted."
}
Write-Host "The draft price is $actual"
Write-Host "Market-specific prices: $($submission.Pricing.MarketSpecificPricings | ConvertTo-Json -Compress)"

if ($env:STORE_AUTO_SUBMIT -ne "true") {
  Write-Host "::notice::STORE_AUTO_SUBMIT is not true, so the Microsoft Store submission was left as a draft"
  exit 0
}
msstore submission publish $productId
