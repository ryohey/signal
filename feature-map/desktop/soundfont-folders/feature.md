# Use the SoundFonts of a folder

## What it does

In the desktop app a person can add folders of the computer to the settings. The SoundFont files found in them are listed and can be chosen like other SoundFonts.

## Ways in

- Choose Settings, then SoundFont, then press Add under Location and pick a folder: `add-and-choose`
- Click a SoundFont of the folder in the list to choose it: `add-and-choose`
- Press Scan to read the folders again: `scan-again`
- Press the × next to a folder to remove it: `remove-folder`

## Rules

- [observed] With no folder, the settings say "No scan paths". `add-and-choose`
- [observed] Adding a folder lists it and its SoundFonts at once, without pressing Scan. None of them is chosen by itself. `add-and-choose`
- [observed] The chosen SoundFont of a folder is the one an export is played with. `add-and-choose`
- [observed] The folder, its SoundFonts, and the choice are kept after the page is reloaded. `kept-after-reload`
- [observed] Adding a folder that is already there changes nothing. `add-again`
- [observed] Needs a decision: after Scan, no SoundFont is shown as chosen, but the one chosen before goes on being used for exports. After a reload a warning says that it was not found. `scan-again`
- [observed] Removing a folder takes its SoundFonts off the list. `remove-folder`
- [observed] Needs a decision: when the chosen SoundFont was in the removed folder, no SoundFont is shown as chosen, but it goes on being used for exports. `remove-folder`
- [observed] Needs a decision: after a reload that follows, a warning says that the SoundFont was not found, and Export does nothing, without saying why. `remove-folder`
- [observed] Needs a decision: only files whose name ends in .sf2 are listed. UPPER.SF2 is left out. `real-folder`

## Pitfalls

- The folder that replays can choose is always /sounds, with one SoundFont that only has drums.
- The settings open on the tab that was open last.
- The song is not kept by a reload, so draw a note again before exporting.
