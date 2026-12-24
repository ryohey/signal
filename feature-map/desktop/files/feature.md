# Open and save files in the desktop app

## What it does

In the desktop app the File menu of the menu bar starts a new song, opens and saves MIDI files of the computer, and exports the song as audio. A MIDI file can also be opened with the app from outside.

## Ways in

- Choose New in the menu bar: `new`
- Choose Open, then pick a file: `open`
- Open a MIDI file with the app from outside, as with a double click on it: `open-from-outside`
- Choose Save: `save`
- Choose Save As: `save-as`
- Close the window: `close-window`
- Choose Export, then WAV or MP3: `export`
- The keys that the desktop app shows next to these items [unrecorded: replays only choose the item of the menu]
- Start the app by opening a MIDI file while it is not running [unrecorded: no step for it]
- Recent documents of the computer [unrecorded: outside of the page]

## Rules

- [observed] New starts an empty song. With unsaved changes it first warns "Your edits have not been saved. Are you sure you want to continue?". Cancel keeps the song, OK drops it. Undo does not bring the dropped song back. `new`
- [observed] Open replaces the song with the picked file. Without unsaved changes it does not ask. With unsaved changes it warns in the same way first, and Cancel keeps the song. `open`
- [observed] With unsaved changes Open warns before the file dialog, so cancelling the file dialog after OK keeps the song with its changes. `open-cancel`
- [observed] Opening a file from outside replaces the song, with the same warning when there are unsaved changes. Save then writes back to that file. `open-from-outside`
- [observed] Save on a song without a file asks where to save it. Later saves write to the same file without asking. `save`
- [observed] After saving, the window closes without asking. `save`, `save-as`
- [observed] Save As writes a new file, and later saves write to that file. `save-as`
- [observed] Cancelling the dialog of Save or Save As writes nothing and shows no message. The song still counts as unsaved. `save-cancel`
- [observed] Closing the window without changes closes it. With unsaved changes the app first asks "Your edits have not been saved. Be sure to download it before exiting. Do you really want to close it?" with Close and Cancel. Cancel keeps the window open. `close-window`
- [observed] Needs a decision: the question on closing tells the user to download the song, although the desktop app has Save and no download. `close-window`
- [observed] Export writes song.wav or song.mp3 of the whole song, and shows "Exporting audio..." meanwhile. `export`
- [observed] Exporting does not save the song: closing the window still asks. `export`

## Pitfalls

- In replays a file written for the first time is always called untitled.mid.
- A check of the song saves it in the desktop app, so changes made before it no longer count as unsaved.
- Cancel in the warnings is chosen with an answer step before the operation.
