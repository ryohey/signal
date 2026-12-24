# Start a new song

## What it does

Replaces the current song with an empty one: a tempo of 120, a time signature of 4/4, and one empty track.

## Ways in

- Choose New in the File menu: `menu`
- Press Ctrl or ⌘ and N: `shortcut-mod-n`
- Press Alt and N: `shortcut-alt-n`
- The File menu when signed in [unrecorded: needs an account and the network]

## Rules

- [observed] The new song has one empty track on channel 1, a tempo of 120, and 4/4. The track has no name of its own and is shown as "Track 1". `menu`
- [observed] A new song has no file yet, so Save cannot be chosen in the File menu. `menu`
- [observed] If there are no unsaved changes, the new song starts without a question. `shortcut-mod-n`
- [observed] If there are unsaved changes, the app asks first. Cancel keeps the song, OK replaces it. `unsaved-asks-first`
- [observed] Undo does not bring the previous song back. `unsaved-asks-first`
- [observed] Playback stops and the playback position returns to the start. `resets`

## Pitfalls

- Replays save the song after every step unless the log opens it with `keepUnsaved`. A check of the song also saves it, which gives a new song a file and makes Save available.
