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

# A draft may already exist. Use only the submission that reached the store.
$token = Invoke-RestMethod -Method Post -Uri "https://login.microsoftonline.com/$env:PARTNER_CENTER_TENANT_ID/oauth2/token" -Body @{
  grant_type = "client_credentials"
  client_id = $env:PARTNER_CENTER_CLIENT_ID
  client_secret = $env:PARTNER_CENTER_CLIENT_SECRET
  resource = "https://manage.devcenter.microsoft.com"
}
$headers = @{ Authorization = "Bearer $($token.access_token)" }
$appUri = "https://manage.devcenter.microsoft.com/v1.0/my/applications/$productId"
$app = Invoke-RestMethod -Uri $appUri -Headers $headers
$previous = "first"
if ($app.lastPublishedApplicationSubmission.id) {
  $live = Invoke-RestMethod -Uri "$appUri/submissions/$($app.lastPublishedApplicationSubmission.id)" -Headers $headers
  $versions = @($live.applicationPackages | Where-Object { $_.version -and $_.fileStatus -ne "PendingDelete" } |
    ForEach-Object { [version]$_.version } | Sort-Object -Descending)
  if (!$versions.Count) { throw "No live Windows package version found" }
  $previous = $versions[0].ToString(3)
}
$notes = node ../changelog/desktop.mjs windows $previous | ConvertFrom-Json -AsHashtable
if (!$notes.en) { throw "No Windows release notes" }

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
# The CLI replaces the entire draft. Round-trip the full JSON and verify it.
$expected = @{}
foreach ($listing in $submission.Listings.PSObject.Properties) {
  $locale = $listing.Name
  $key = switch -Regex ($locale) {
    "^ja" { "ja" }
    "^fr" { "fr" }
    "^zh-(tw|hk|mo|hant)" { "zh-Hant" }
    "^zh-(cn|sg|hans)" { "zh-Hans" }
    default { "en" }
  }
  $expected[$locale] = $notes[$key]
  $listing.Value.BaseListing | Add-Member -Force -NotePropertyName ReleaseNotes -NotePropertyValue $expected[$locale]
}
if (!$expected.Count) { throw "No listings found" }
$json = $submission | ConvertTo-Json -Depth 100 -Compress
msstore submission update $productId $json | Out-Null
$verified = msstore submission get $productId | Out-String | ConvertFrom-Json
if ($verified.Pricing.PriceId -ne $priceId) { throw "The draft price changed" }
foreach ($locale in $expected.Keys) {
  if ($verified.Listings.$locale.BaseListing.ReleaseNotes -cne $expected[$locale]) {
    throw "Release notes do not match for $locale"
  }
}
Write-Host "The draft price is $actual"
Write-Host "Market-specific prices: $($submission.Pricing.MarketSpecificPricings | ConvertTo-Json -Compress)"

if ($env:STORE_AUTO_SUBMIT -ne "true") {
  Write-Host "::notice::STORE_AUTO_SUBMIT is not true, so the Microsoft Store submission was left as a draft"
  exit 0
}
msstore submission publish $productId
