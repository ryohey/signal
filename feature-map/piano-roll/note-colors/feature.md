# Tell notes apart by their color

## What it does

The notes of the chosen track are blue, or a mix of the track's own color once it has one. Their color also shows how hard they are played and whether they are selected. A red line marks the playback position and runs over the notes.

## Ways in

- Open a song and look at the notes of the chosen track: `same-color`
- Draw or change the velocity of a note: `velocity`
- Give the track a color: `track-color`
- Select notes: `selection`
- Move the playback position onto a note: `position-line`
- Choose a drum track: `drum-notes`
- Put the mouse over a note [unrecorded: a log cannot move the mouse without pressing a button]

## Rules

- [observed] A note with a low velocity is faint, close to the color of the background. Other notes stay as they are. `velocity`
- [observed] When the track has a color of its own, its notes take on that color. Taking the color away makes them blue again. Notes of a track without a color stay blue. `track-color`
- [observed] Selected notes turn very pale, and the box drawn around them is tinted. Escape brings back the usual colors. `selection`
- [observed] The box of a selection without notes is tinted too, and Escape takes it away. `empty-selection`
- [observed] The playback position is a red line drawn over the notes. `position-line`
- [observed] Drum notes are round dots instead of bars. They are blue, and pale while selected, as a just drawn one is. `drum-notes`
- [observed] A note looks the same on a black key row as on a white one, when its track is muted, and while the song is playing and the note is sounding. `same-color`

## Pitfalls

- A short note is mostly covered by its name. Check the color of its right part, or of a note long enough.
- With the pencil, right clicking a note deletes it, and a click on an empty place draws a new note that is selected.
- Clicking a note with the selection tool does not select it. It moves the playback position, and the red line then crosses the note.
