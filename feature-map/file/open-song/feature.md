# Open a MIDI file

## What it does

Replaces the current song with the contents of a MIDI file.

## Ways in

- Choose Open in the File menu, then pick a file: `menu`
- Press Ctrl or ⌘ and O: `shortcut-mod-o`
- Press Alt and O: `shortcut-alt-o`
- Drop a MIDI file on the window: `drop-file`
- The Open item of browsers that cannot give the app access to files [unrecorded: replays always give that access]
- Open a song stored in the cloud when signed in [unrecorded: needs an account and the network]

## Rules

- [observed] If there are unsaved changes, the app asks first, both for the file dialog and for a dropped file. Cancel keeps the song, OK replaces it. `unsaved-asks-first`
- [observed] A song opened through the file dialog can be saved back to its file: Save can be chosen. `menu`
- [observed] A dropped file opens without a file to save to: Save cannot be chosen. `drop-file`
- [observed] Needs a decision: the two ways of opening differ in whether Save works afterwards. `menu`, `drop-file`
- [observed] The screen stays the same. The playback position returns to the start and the first track is selected. `resets`
- [observed] Undo does not bring the previous song back. `clears-undo`
- [observed] Closing the file dialog without picking a file keeps the song. `cancel-dialog`
- [observed] A file that has no track besides the one for the tempo opens with an empty track to write in. `no-tracks`

## Pitfalls

- A check of the song saves it, so unsaved changes are gone afterwards as far as the app knows. To check the question, do not look at the song between the change and the opening.
