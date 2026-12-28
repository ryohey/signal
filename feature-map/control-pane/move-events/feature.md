# Select and move controller events

## What it does

Selects points in the graph of the control pane and moves them to another time or value. Works on one point or on several at once.

## Ways in

- With the selection tool of the toolbar, drag a point: `drag-point`
- With the selection tool, drag across the graph to select the points in that time range, then drag one of them: `drag-selected-points`
- On a touch screen, do the same with one finger: `finger`

## Rules

- [observed] Dragging a point changes its time and value, and the new time snaps to the grid. `drag-point`
- [observed] Selecting goes by time only: the height of the box does not matter. Selected points move together and keep their distances. Other points stay where they are. `drag-selected-points`
- [observed] Dragging the box to the edge of the view scrolls the view for as long as the pointer stays there, and the box grows with it. `scroll-at-edge`
- [observed] A point dropped at the time of another point replaces it. `drop-on-point`
- [observed] Each value stops at the end of the range on its own, so points moved together can lose their differences in value. `values-stop-at-top`
- [observed] One undo takes back one whole drag, and one redo repeats it. `undo-and-redo`
- [observed] Shift held during the drag turns snapping off. `shift-without-snapping`
- [observed] Needs a decision: when points moved together are dragged past the start of the song, they pile up at the start and only one of them is left. A point that was already there is lost too. `merge-at-song-start`
- [observed] Clicking a point without moving it adds no step for undo. `click-adds-no-undo`

## Pitfalls

- With the pencil tool, dragging on a point draws new events instead of moving it.
- The tool is chosen in the toolbar of the piano roll, not with the pencil, line and curve buttons of the control pane.
