# Cut, copy and paste an event in the list

## What it does

Copies one event of the track being edited through its row in the event list, and pastes it at another place. Cut also removes the original.

## Ways in

- Right-click a row and choose Cut, Copy or Paste: `context-menu`, `cut`
- Click the name of the kind in a row, then press Ctrl or ⌘ with C, X or V: `keys`

## Rules

- [observed] The event is pasted on the tick of the row that has the focus or was right-clicked, with the same values. `context-menu`, `keys`
- [observed] The pasted row has the focus, so the next key works on it. `keys`
- [observed] Right after a cut no row has the focus, and the event is pasted at the playhead. `cut`, `keys`
- [observed] While notes are selected, only the event of the row is cut, not the selection. `selected-notes`
- [observed] A cut and a paste are each one undo step. `cut`

## Pitfalls

- What is copied in the event list can only be pasted into the event list, and what is copied in the piano roll only there.
- Click the Event column. While the cursor is in a cell that can be typed into, the keys work on its text.
