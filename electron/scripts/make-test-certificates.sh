#!/bin/bash
# Makes certificates and a provisioning profile with which a CI runner can test
# the signing of the Mac App Store package. Apple does not accept them.
set -euo pipefail

folder="$RUNNER_TEMP/test-certificates"
mkdir "$folder"
cd "$folder"
team=SIGNALCI
distribution="Apple Distribution: Test ($team)"
installer="3rd Party Mac Developer Installer: Test ($team)"
# macOS can not import the .p12 files of OpenSSL 3
openssl=/usr/bin/openssl

"$openssl" genrsa -out key.pem 2048
make_certificate() {
  cat > "$1.cnf" <<EOF
[req]
distinguished_name = name
x509_extensions = extensions
prompt = no
[name]
CN = $2
OU = $team
[extensions]
basicConstraints = critical, CA:false
keyUsage = critical, digitalSignature
extendedKeyUsage = critical, $3
EOF
  "$openssl" req -new -x509 -days 30 -key key.pem -config "$1.cnf" -out "$1.pem"
  sudo security add-trusted-cert -d -r trustRoot -k /Library/Keychains/System.keychain "$1.pem"
}
make_certificate distribution "$distribution" codeSigning
make_certificate installer "$installer" 1.2.840.113635.100.4.9
"$openssl" pkcs12 -export -inkey key.pem -in distribution.pem -certfile installer.pem -passout pass:test -out certificates.p12

cat > profile.plist <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
  <dict>
    <key>Name</key>
    <string>signal test</string>
    <key>Platform</key>
    <array><string>OSX</string></array>
    <key>ExpirationDate</key>
    <date>2100-01-01T00:00:00Z</date>
    <key>Entitlements</key>
    <dict>
      <key>com.apple.developer.team-identifier</key>
      <string>$team</string>
    </dict>
  </dict>
</plist>
EOF
"$openssl" smime -sign -binary -nodetach -outform der -signer distribution.pem -inkey key.pem -in profile.plist -out signal.provisionprofile

{
  echo "APPLE_DISTRIBUTION_CERTIFICATE_NAME=$distribution"
  echo "APPLE_INSTALLER_CERTIFICATE_NAME=$installer"
  echo "APPLE_CERTIFICATES_P12_BASE64=$(base64 < certificates.p12 | tr -d '\n')"
  echo "APPLE_CERTIFICATES_PASSWORD=test"
  echo "APPLE_PROVISIONING_PROFILE_BASE64=$(base64 < signal.provisionprofile | tr -d '\n')"
} >> "$GITHUB_ENV"
