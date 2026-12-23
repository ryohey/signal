# Select a range of the song

## What it does

Marks a block of the arrange view, covering a stretch of time on one or more tracks, so that it can be moved, copied, deleted or changed.

## Ways in

- Drag across the track rows from one corner of the block to the other: `drag-across-tracks`
- Drag on the ruler [unrecorded: it selects nothing, see Rules]

## Rules

- [observed] A range covers every track between the start and the end of the drag, in either direction. Other tracks are not part of it. `drag-across-tracks`
- [observed] With the default setting, the range widens to whole measures. `drag-across-tracks`
- [observed] The grid setting in the toolbar changes how finely the range snaps. `grid-setting`
- [observed] A note belongs to the range if it starts inside. A note that starts earlier and reaches into the range is not selected. `starts-inside`
- [observed] Escape, or a click elsewhere in the track rows, clears the selection. `clear-selection`
- [observed] Needs a decision: dragging on the ruler of the arrange view selects nothing, and the right-click menu offers only Paste. `drag-ruler`

## Pitfalls

- A selection is only visible as a picture. Its effect shows in what Delete, the right-click menu and other commands act on.
- Pressing inside a selection moves it instead of starting a new one.
