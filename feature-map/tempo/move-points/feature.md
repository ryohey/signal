# Select and move tempo points

## What it does

Moves points of the tempo graph to another time or another tempo, one point or several at once.

## Ways in

- On the tempo screen, drag a point with the selection tool: `drag-a-point`
- Drag a box over the graph with the selection tool, then drag one of the selected points: `drag-selected-points`
- On a touch screen, do the same with one finger: `finger`

## Rules

- [observed] The time of the dragged point snaps to the grid, also while Shift is held. With the quantize button off, it does not snap. The tempo never snaps. `drag-a-point`
- [observed] A box selects the points by their time only. It does not have to reach their height. `drag-selected-points`
- [observed] Dragging the box to the edge of the view scrolls the view for as long as the pointer stays there, and the box grows with it. `scroll-at-edge`
- [observed] Selected points move together and keep their distances in time and tempo. `drag-selected-points`
- [observed] Dragging a point outside the selection selects only that point. `drag-outside-selection`
- [observed] A point moved onto the time of a point that is not moving replaces it. `drop-on-another-point`
- [observed] Needs a decision: points moved together past the start of the song do not stop together. Each one stops at the start by itself, so their distances change, and points that meet there are merged into one. `drag-past-start`
- [observed] One undo takes back one drag of several points, and one redo repeats it. `undo-and-redo`
- [observed] Needs a decision: the point at the start can be moved away, which leaves the start without a point. `drag-first-point`

## Pitfalls

- With the pencil tool, dragging draws new points and moves nothing.
- The box is made by dragging from an empty place. A drag that starts on a point moves it.
- Values set on the graph can be off by about 0.5 BPM because of the pixel size.
