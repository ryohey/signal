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

fail() {
  echo "$1" >&2
  ask 'get entire contents of every window of process "signal"' | cut -c1-3000 >&2 || true
  pgrep -fl "$app/Contents/MacOS" >&2 || echo "the app is not running" >&2
  exit 1
}

folder="$(mktemp -d "$HOME/Documents/signal.XXXXXX")"
trap 'rm -rf "$folder"' EXIT
# a song with one note
printf 'MThd\0\0\0\006\0\001\0\001\001\340MTrk\0\0\0\014\0\220\074\144\140\200\074\0\0\377/\0' > "$folder/song.mid"
touch -t 202001010000 "$folder/song.mid"

ask() {
  osascript -e "tell application \"System Events\" to $1" 2> /dev/null
}

open -a "$app" "$folder/song.mid"

# The sound output of a CI runner can also record, so macOS asks for the
# microphone. The window stays empty until that is answered. It also has no GPU
# that Electron can use, so the app says in alerts that it cannot draw.
for _ in $(seq 60); do
  ask 'click button "Allow" of window 1 of process "UserNotificationCenter"' > /dev/null || true
  ask 'click button "OK" of sheet 1 of window 1 of process "signal"' > /dev/null ||
    ask 'click button "OK" of window 1 of process "signal"' > /dev/null || true
  title="$(ask 'get name of window 1 of process "signal"' || true)"
  if [[ "$title" == *"song.mid - signal" ]]; then break; fi
  sleep 1
done
[[ "$title" == *"song.mid - signal" ]] || fail "the song did not open, the title is \"$title\""

# Save writes without asking only if the song was opened from a file
ask 'click menu item "Save" of menu 1 of menu bar item "File" of menu bar 1 of process "signal"' > /dev/null ||
  fail "the menu bar did not appear"
sleep 3
test -n "$(find "$folder" -name song.mid -newermt 2021-01-01)" || fail "the song was not saved"
test -d "$HOME/Library/Containers/jp.codingcafe.signal" || fail "the app is not in the sandbox"
echo "opened and saved a file in the sandbox"

osascript -e 'tell application id "jp.codingcafe.signal" to quit'
for _ in $(seq 10); do
  if ! pgrep -f "$app/Contents/MacOS" > /dev/null; then exit; fi
  sleep 1
done
fail "the app did not quit"
