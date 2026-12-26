# Repeat a part of the song

## What it does

Sets a loop, a part of the song between a start flag and an end flag on the ruler, and plays that part over and over.

## Ways in

- Click the ruler with Ctrl (⌘) to set the start, or with Alt to set the end: `modifier-clicks`
- Right-click the ruler and choose Set Loop Start or Set Loop End: `context-menu`
- Turn the loop on and off with the loop button in the transport bar: `modifier-clicks`

## Rules

- [observed] The loop button appears only once a loop point has been set. The loop starts off turned off. `modifier-clicks`
- [observed] The first point set puts both flags at that place. Setting a point does not move the playback position. `modifier-clicks`, `context-menu`
- [observed] The start cannot be after the end: a point set beyond the other one takes the other one with it. `points-pass-each-other`
- [observed] While the loop is on, playback jumps from the end back to the start, and the notes in between are sent again each time. `repeat`
- [observed] Playback that starts after the end of the loop goes on without jumping back. `start-past-end`
- [observed] Turning the loop off during playback lets it go on past the end. Stop goes to the start of the song and keeps the flags. `turn-off-and-stop`
- [observed] A loop whose start and end are at the same place does not repeat, even when turned on. `one-point-only`
- [observed] Setting a point is a step for undo. Undo and redo do not turn the loop on or off. `undo`
- [observed] The loop is saved in the MIDI file as the markers "loopStart" and "loopEnd", and opening the file brings it back, turned off. A loop whose start and end are at the same place is not saved. [unrecorded: replays cannot reopen what they saved. Unit tests of the core package cover it]
- [observed] A file with only one of the two markers repeats from the start or to the end of the song. [unrecorded: the songs of replays have no markers]

## Pitfalls

- Setting the flags is not enough; the loop button has to be turned on.
- Stop goes to the start of the song, not to the start of the loop.
