#!/bin/bash
# Installs the signing certificates in a temporary keychain on a CI runner.
set -euo pipefail

: "${APPLE_CERTIFICATES_P12_BASE64:?}" "${APPLE_CERTIFICATES_PASSWORD:?}" "${APPLE_PROVISIONING_PROFILE_BASE64:?}"

keychain="$RUNNER_TEMP/signing.keychain-db"
password=$(uuidgen)
certificates="$RUNNER_TEMP/certificates.p12"
profile="$RUNNER_TEMP/signal.provisionprofile"

printf '%s' "$APPLE_CERTIFICATES_P12_BASE64" | base64 --decode > "$certificates"
printf '%s' "$APPLE_PROVISIONING_PROFILE_BASE64" | base64 --decode > "$profile"

security create-keychain -p "$password" "$keychain"
security set-keychain-settings -lut 21600 "$keychain"
security unlock-keychain -p "$password" "$keychain"
security import "$certificates" -k "$keychain" -f pkcs12 -P "$APPLE_CERTIFICATES_PASSWORD" \
  -T /usr/bin/codesign -T /usr/bin/productbuild -T /usr/bin/productsign
security set-key-partition-list -S apple-tool:,apple:,codesign: -s -k "$password" "$keychain" > /dev/null
security list-keychains -d user -s "$keychain" login.keychain-db
rm "$certificates"

echo "APPLE_PROVISIONING_PROFILE=$profile" >> "$GITHUB_ENV"
