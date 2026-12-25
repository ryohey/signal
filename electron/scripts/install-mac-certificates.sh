#!/bin/bash
# Installs the signing certificates in a temporary keychain on a CI runner.
set -euo pipefail

: "${APPLE_CERTIFICATES_P12_BASE64:?}" "${APPLE_CERTIFICATES_PASSWORD:?}" "${APPLE_PROVISIONING_PROFILE_BASE64:?}" \
  "${APPLE_DISTRIBUTION_CERTIFICATE_NAME:?}" "${APPLE_INSTALLER_CERTIFICATE_NAME:?}"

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

# When two certificates in the .p12 share one private key, only one of them is
# imported. Add each certificate again on its own, it then finds the key.
folder=$(mktemp -d)
/usr/bin/openssl pkcs12 -in "$certificates" -nokeys -passin env:APPLE_CERTIFICATES_PASSWORD |
  awk -v folder="$folder" '/BEGIN CERTIFICATE/ { n++; on = 1 } on { print > (folder "/" n ".pem") } /END CERTIFICATE/ { on = 0 }'
for certificate in "$folder"/*.pem; do
  # fails for a certificate that is already there, the check below decides
  security add-certificates -k "$keychain" "$certificate" || true
done
rm -r "$folder" "$certificates"

# An expired or untrusted certificate is only in the list without -v
identities=$(security find-identity -v "$keychain")
for name in "$APPLE_DISTRIBUTION_CERTIFICATE_NAME" "$APPLE_INSTALLER_CERTIFICATE_NAME"; do
  if ! grep -qF "$name" <<< "$identities"; then
    echo "::error::APPLE_CERTIFICATES_P12_BASE64 has no valid certificate with a private key for \"$name\""
    security find-identity "$keychain"
    exit 1
  fi
done

expiration=$(security cms -D -i "$profile" | plutil -extract ExpirationDate raw -)
if [[ "$expiration" < "$(date -u +%Y-%m-%dT%H:%M:%SZ)" ]]; then
  echo "::error::The provisioning profile expired on $expiration"
  exit 1
fi

echo "APPLE_PROVISIONING_PROFILE=$profile" >> "$GITHUB_ENV"
