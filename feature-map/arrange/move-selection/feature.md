# Move a selection

## What it does

Moves everything in a selected range of the arrange view to another time or track: the notes, and changes such as volume.

## Ways in

- Drag to select a range, then grab the inside and drag it left or right: `drag-in-time`
- Select a range the same way, then drag it up or down to another track: `drag-to-another-track`
- Drag on the ruler to select a range across all tracks, then move it [unrecorded: no step for the ruler]

## Rules

- [observed] Notes and changes such as volume move together. Nothing changes outside the range or on unselected tracks. `drag-in-time`
- [observed] With the default setting, both the selected range and its destination snap to measures. `snap-to-measure`
- [observed] Notes that are already at the destination stay. `drag-to-another-track`
- [observed] A range that reaches the last track cannot move further down. It still moves left and right. `stop-at-last-track`
- [observed] One undo takes back the whole move, even across several tracks. `undo-and-redo`
- [observed] Needs a decision: moving a range that includes the start of the song to another track also moves the track name. The original track loses its name, and the name of the destination track is overwritten. `first-measure-to-another-track`

## Pitfalls

- Pressing outside the range starts a new selection instead of moving the old one.
- A move of less than half a measure snaps back, so nothing changes.
- The instrument is set at the start of the song, so moving a range that includes the start moves the instrument setting too.
