# Add and choose SoundFonts

## What it does

Adds SoundFont files to the browser and picks the one that the built-in synthesizer plays with.

## Ways in

- Press Settings, then SoundFont, then Add, and pick a file: `add-and-choose`
- Click a SoundFont in the list to choose it: `add-and-choose`
- Press the × next to an added SoundFont to remove it: `remove`
- The folders of SoundFonts in the desktop app [unrecorded: belongs to desktop/soundfont-folders]
- The warning next to an instrument that the chosen SoundFont lacks [unrecorded: the warning is an icon with a tooltip, which the replay cannot check]

## Rules

- [observed] An added SoundFont appears in the list but is not chosen by itself. `add-and-choose`
- [observed] The chosen SoundFont is the one an export is played with. `add-and-choose`
- [observed] Added SoundFonts and the choice are kept after the page is reloaded. `kept-after-reload`
- [observed] A file that is not a SoundFont is added to the list without complaint. Choosing it shows a warning that the SoundFont failed to load, and the one chosen before stays. `not-a-soundfont`
- [observed] The built-in SoundFont has no × button; added ones do, and × removes them without asking. `remove`
- [observed] Needs a decision: when the chosen SoundFont is removed, no SoundFont is shown as chosen, but the removed one goes on being used for exports. `remove`
- [observed] Needs a decision: after a reload that follows, a warning says that the SoundFont was not found, no SoundFont is chosen, and Export does nothing, without saying why. `remove`

## Pitfalls

- The song is not kept by a reload, so draw a note again before exporting.
- The SoundFont named Drums in replays only has drums.
