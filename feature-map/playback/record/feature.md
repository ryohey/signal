# Record from a MIDI keyboard

## What it does

Plays the song and writes what is played on a connected MIDI keyboard into it.

## Ways in

- Click the record button in the transport bar. It is there once a MIDI input is enabled in the settings: `record-button`
- Press the R key: `r-key`

## Rules

- [observed] Recording starts playback from the current position. A key becomes a note at the time it was played, with its pitch, length and velocity. Clicking record again ends both recording and playback. `record-button`
- [observed] With the default settings, notes go to the selected track, whatever channel the keyboard sends on. `r-key`
- [observed] The play button and the stop button also end recording. Keys played afterwards are not written. `pause-and-stop-end-recording`
- [observed] While recording, the position cannot be moved, for example with the ruler or the fast forward button. `position-locked`
- [observed] Needs a decision: the stop button pressed during recording ends it but leaves the position where it was. A second press goes to the start. `pause-and-stop-end-recording`
- [observed] Needs a decision: recording adds no undo step of its own. Right after only recording, the Edit menu offers no Undo, and an undo after an earlier edit takes away what was recorded since together with that edit. `undo`

## Pitfalls

- Without an enabled MIDI input there is no record button.
