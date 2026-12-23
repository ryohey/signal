# The app as it is in the Mac App Store: in the sandbox, signed ad hoc.
set -x
mkdir -p probe-shots
APP="$PWD/electron/out/signal-mas-$(uname -m)/signal.app"
E="$PWD/electron"
find "$APP/Contents/Frameworks" -depth \( -name '*.app' -o -name '*.framework' -o -name '*.dylib' \) -print0 | while IFS= read -r -d '' f; do
  codesign -f -s - --entitlements "$E/entitlements.child.plist" "$f"
done
codesign -f -s - --entitlements "$E/entitlements.plist" "$APP"
codesign -d --entitlements - "$APP" 2>&1 | head -30
T="$HOME/Documents/signal probe"; mkdir -p "$T/fonts"
cat > /tmp/song.mts <<'J'
import fs from "node:fs"
const { loadSong } = await import(`${process.argv[2]}/packages/feature-replay/src/featureMap.ts`)
const { songFileToMidi } = await import(`${process.argv[2]}/packages/feature-replay/src/song.ts`)
fs.writeFileSync(process.argv[3], songFileToMidi(loadSong(`${process.argv[2]}/feature-map`, "two-tracks")))
J
node /tmp/song.mts "$PWD" "$T/sandbox.mid"
cp "$E/assets/soundfonts/A320U_drums.sf2" "$T/fonts/drums.sf2"
title() { osascript -e 'tell application "System Events" to get name of windows of (every process whose name is "signal")'; }
key() { osascript -e "tell application \"System Events\" to $1"; }
open -a "$APP" "$T/sandbox.mid"; sleep 15; title; screencapture -x probe-shots/mas-open.png
ls -la "$HOME/Library/Containers" | grep -i signal
# Settings from the menu bar, SoundFont, Add
osascript -e 'tell application "System Events" to tell process "signal" to click menu item "Settings" of menu 1 of menu bar item "File" of menu bar 1'; sleep 2
screencapture -x probe-shots/mas-settings.png
osascript -e 'tell application "System Events" to tell process "signal" to get {position, size} of window 1'
# save back into the opened file through the menu bar
B=$(stat -f %m "$T/sandbox.mid"); key 'key code 53'; sleep 1
osascript -e 'tell application "System Events" to tell process "signal" to click menu item "Save" of menu 1 of menu bar item "File" of menu bar 1'; sleep 2
echo "saved: before $B after $(stat -f %m "$T/sandbox.mid")"; screencapture -x probe-shots/mas-saved.png
osascript -e 'tell application "signal" to quit'; sleep 3; pgrep -l signal
open -a "$APP"; sleep 10; title; screencapture -x probe-shots/mas-again.png
log show --last 3m --predicate 'process == "signal" OR (sender == "Sandbox" AND eventMessage CONTAINS "signal")' --style compact 2>/dev/null | grep -i "deny" | head -20
true
