#!/bin/bash
# Starts the packaged app for the Mac App Store in its sandbox, opens a MIDI
# file with it, and saves the file. Signs it ad hoc, which is enough to start.
set -euo pipefail
app="$1"
here="$(cd "$(dirname "$0")/.." && pwd)"

# Signing for the store adds the team in these two places. In the sandbox, the
# processes of the app only find each other through a group of the team.
group="SIGNALCI.jp.codingcafe.signal"
plutil -replace ElectronTeamID -string SIGNALCI "$app/Contents/Info.plist"
entitlements="$(mktemp)"
cp "$here/entitlements.plist" "$entitlements"
plutil -insert "com\.apple\.security\.application-groups" -json "[\"$group\"]" "$entitlements"

find "$app/Contents" -depth \( -name "*.app" -o -name "*.framework" -o -name "*.dylib" \) -print0 |
  while IFS= read -r -d "" code; do
    codesign --force --sign - --entitlements "$here/entitlements.child.plist" "$code"
  done
codesign --force --sign - --entitlements "$entitlements" "$app"

title() {
  osascript -e 'tell application "System Events" to get name of windows of (every process whose name is "signal")'
}
wait_for_title() {
  for _ in $(seq 30); do
    if [[ "$(title)" == *"$1"* ]]; then return; fi
    sleep 1
  done
  echo "expected the title \"$1\", found \"$(title)\"" >&2
  pgrep -fl "$app" >&2 || echo "the app is not running" >&2
  log show --last 1m --style compact --predicate 'process == "signal" OR eventMessage CONTAINS "signal("' |
    grep -i "error\|deny\|fatal\|crash" | head -20 >&2
  exit 1
}

folder="$(mktemp -d "$HOME/Documents/signal.XXXXXX")"
trap 'rm -rf "$folder"' EXIT
# an empty song: one track that only ends
printf 'MThd\0\0\0\006\0\001\0\001\001\340MTrk\0\0\0\004\0\377/\0' > "$folder/song.mid"
touch -t 202001010000 "$folder/song.mid"

open -a "$app" "$folder/song.mid"
wait_for_title "song.mid - signal"
test -d "$HOME/Library/Containers/jp.codingcafe.signal"
echo "opened a file in the sandbox"

osascript -e 'tell application "System Events" to tell process "signal" to click menu item "Save" of menu 1 of menu bar item "File" of menu bar 1'
sleep 3
test "$(find "$folder" -name song.mid -newermt 2021-01-01)"
wait_for_title "song.mid - signal"
echo "saved the file"

osascript -e 'tell application id "jp.codingcafe.signal" to quit'
for _ in $(seq 10); do
  if ! pgrep -x signal > /dev/null; then echo "quit"; exit; fi
  sleep 1
done
echo "the app did not quit" >&2
exit 1
