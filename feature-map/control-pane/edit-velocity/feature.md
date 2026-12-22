# Draw the velocity of notes

## What it does

The Velocity tab of the control pane shows a bar for each note. Dragging changes how strongly notes are played.

## Ways in

- Click or drag the bar of a note: `drag-bar`
- Drag across the graph, starting beside the bars: `draw-across`
- Set a number for selected notes in a dialog: see the feature piano-roll/set-note-velocity [unrecorded: belongs to that feature]

## Rules

- [observed] Clicking or dragging a bar sets the velocity of that note to the height of the pointer. Other notes and the rest of the note stay the same. `drag-bar`
- [observed] Drawing across the graph gives each note that is passed the height of the drawn line where the note starts. `draw-across`
- [observed] While notes are selected, drawing across changes only the selected ones. A bar that is dragged changes its note even if it is not selected. `selected-notes`
- [observed] Of notes that start together, dragging the bar changes only one, and drawing across changes all of them. `chord`
- [observed] A note drawn afterwards gets the velocity that was last set with a bar. `new-note-velocity`
- [observed] Needs a decision: one undo does not take back a whole drag of a bar, only its last small movement. `undo-drag`
- [observed] Needs a decision: drawing across the graph has no undo step of its own. Undo takes it back together with the edit made before it, and does nothing if there was none. `undo-drawing-across`

## Pitfalls

- A note that was just drawn is selected, so drawing across changes only that note. Click an empty place with the selection tool first.
- Bars are only a few pixels wide. A drag that starts beside a bar draws across the graph instead.
