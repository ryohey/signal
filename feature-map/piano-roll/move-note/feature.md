# Move a note

## What it does

Moves notes in the piano roll to another time or pitch. Length and velocity stay the same. Works on a single note or on several selected notes at once.

## Ways in

- Grab the middle of a note and drag it: `drag-center`
- Draw a box around notes with the selection tool, then drag one of them: `drag-selected-notes`
- Select a note and press the up or down arrow key (pitch only): `arrow-keys-change-pitch`
- Type a new Tick for the note in the event list (time only): `event-list`
- On a touch screen, drag a note with one finger: `finger`
- On a phone, touch any part of a note with the pencil and drag it: `phone-pencil`, `phone-pitch`, `phone-drums`

## Rules

- [observed] Moving a note keeps its length and velocity. `drag-center`
- [observed] The new time snaps to the nearest grid line. With the default setting, a note jumps to the next line once it is half an eighth note away. `snap-to-grid`
- [observed] Pressing Shift during the drag turns snapping off. `shift-ignores-grid`
- [observed] Notes moved together keep their distances in time and pitch. `drag-selected-notes`
- [observed] When notes moved together would pass the start of the song, all of them stop as soon as the first one reaches it. `stop-at-song-start`
- [observed] The up and down arrow keys move by a semitone, or by an octave with Shift. Unselected notes stay where they are. `arrow-keys-change-pitch`
- [observed] One undo takes back one whole drag, and one redo repeats it. `undo-and-redo`
- [observed] On a phone, a drag straight up or down changes only the pitch, even of a note between grid lines. `phone-pitch`, `phone-off-grid`

## Pitfalls

- Grabbing the edge of a note changes its length instead of moving it.
- Pressing a note while Shift is already down adds it to the selection and does not move it. Press Shift after the mouse button.
- The left and right arrow keys select the neighboring note. They do not move anything.
