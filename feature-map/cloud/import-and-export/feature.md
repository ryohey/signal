# Import and export MIDI files while signed in

## What it does

While signed in, Import MIDI reads a MIDI file from the computer and stores it as a new song in the cloud. Export MIDI writes the current song to a MIDI file on the computer.

## Ways in

- Choose Import MIDI in the File menu, then pick a file: `import`
- Choose Export MIDI in the File menu: `export`
- Import in browsers that cannot give the app access to files [unrecorded: replays always give that access]
- Export in browsers that cannot give the app access to files [unrecorded: replays always give that access]

## Rules

- [observed] An imported file replaces the current song and is stored in the cloud at once, under the name of the file. `import`
- [observed] With unsaved changes, Import MIDI asks first whether to save them. Cancel keeps the song. No drops the changes and imports. `unsaved-asks-first`
- [observed] Needs a decision: when the current song is already stored in the cloud, the imported song is not stored. The browser warns "This song is not loaded from the cloud". `import-over-stored-song`
- [observed] Needs a decision: closing the file dialog without picking a file still stores the current song in the cloud. `cancel-import`
- [observed] Export MIDI writes to a newly picked file and stores nothing in the cloud. `export`
- [observed] Needs a decision: after Export MIDI the app no longer counts the song as unsaved. Save cannot be chosen, and New does not ask, although the changes are not in the cloud. `export`

## Pitfalls

- In replays a picked file for writing is always called "untitled".
- What was written into the file is not checked.
