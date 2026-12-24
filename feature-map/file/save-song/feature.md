# Save the song

## What it does

Writes the song to a MIDI file on the computer. Save writes to the file the song already has. Save As asks for a file.

## Ways in

- Choose Save in the File menu: `menu`
- Choose Save As in the File menu: `save-as-menu`
- Press Ctrl or ⌘ and S: `shortcut-mod-s`
- Press Alt and S: `shortcut-alt-s`
- Press Ctrl or ⌘, Shift, and S (Save As): `shortcut-mod-shift-s`
- Press Alt, Shift, and S (Save As): `shortcut-alt-shift-s`
- Save in browsers that cannot give the app access to files, which downloads the song [unrecorded: replays always give that access]
- Save to the cloud when signed in [unrecorded: needs an account and the network]
- A dropped song in browsers that cannot give the app access to files [unrecorded: replays always give that access]

## Rules

- [observed] Save overwrites the file the song was opened from. `menu`, `shortcut-mod-s`
- [observed] Save As writes to a newly picked file, also when the song already has one. `save-as-menu`
- [observed] A new song has no file. Save cannot be chosen in the menu, but the shortcut asks for a file. `new-song-has-no-file`
- [observed] Save overwrites the file of a dropped song. `dropped-song`
- [observed] After saving, starting a new song does not ask about unsaved changes. `menu`
- [observed] After a change, a save, and an undo, the song counts as unsaved, because it differs from the file. `undo-after-save`
- [observed] Undo does not forget the file: saving after an undo still overwrites it. `save-after-undo`
- [observed] Closing the dialog of Save As without picking a file writes nothing, and the song keeps its file. `cancel-save-as`

## Pitfalls

- In replays a picked file is always called "untitled".
- What was written into the file is not checked.
