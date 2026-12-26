# Cut, copy and paste events in the list

## What it does

Copies events of the track being edited through their rows in the event list, and pastes them at another place. Cut also removes the originals.

## Ways in

- Right-click a row and choose Cut, Copy or Paste: `context-menu`, `cut`
- Click a row, click another with Shift, and right-click one of the selected rows: `several`
- Click the name of the kind in a row, then press Ctrl or ⌘ with C, X or V: `keys`

## Rules

- [observed] The event is pasted on the tick of the row that is selected or was right-clicked, with the same values. `context-menu`, `keys`
- [observed] Several events keep their distances, and the first one goes to the tick of the row. `several`
- [observed] Right-clicking a selected row keeps the selection, and the menu works on all of it. `several`
- [observed] The pasted rows are selected, so the next key works on them. `keys`, `several`
- [observed] Right after a cut no row is selected, and the event is pasted at the playhead. `cut`, `keys`
- [observed] While notes are selected, only the event of the row is cut, not the selection. `selected-notes`
- [observed] A cut and a paste are each one undo step. `cut`

## Pitfalls

- What is copied in the event list can only be pasted into the event list, and what is copied in the piano roll only there.
- Click the Event column. While the cursor is in a cell that can be typed into, the keys work on its text.
