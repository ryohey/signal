# Change the instrument in the middle of a song

## What it does

Puts an instrument change at the playback position, so that a track switches to another instrument from there on. Each change shows as a label with the instrument name at its time in the piano roll, and can be edited, moved, or deleted there.

## Ways in

- Move the playback position, open the instrument button in the toolbar, choose, press the arrow next to OK, then Insert: `insert-button`
- Double-click a label to choose another instrument: `double-click-label`
- Drag a label to another time: `drag-label`
- Right-click a label to delete it: `right-click-label`
- Double-click a label and press Delete in the dialog: `dialog-delete`

## Rules

- [observed] Insert adds a change at the playback position and keeps the earlier one. The toolbar button shows the instrument in effect at the playback position. `insert-button`
- [observed] The inserted change does not snap to the grid. `insert-at-playback-position`
- [observed] One undo takes back an insert and one redo repeats it. `insert-button`
- [observed] Pressing OK instead of Insert, with the position after a change, replaces the instrument of that change and adds none. `ok-after-change`
- [observed] Choosing another instrument from a label changes that change only, and one undo takes it back. `double-click-label`
- [observed] A dragged label snaps to the grid, and one undo puts it back. `drag-label`
- [observed] Needs a decision: deleting by right-click is not an undo step of its own. The next undo takes back the step before it, so after a drag and a delete, one undo brings the change back at its time before the drag. `right-click-label`
- [observed] Needs a decision: deleting with the dialog's Delete button cannot be undone either; after inserting and deleting, undo changes nothing visible. `dialog-delete`
- [observed] Needs a decision: inserting twice at the same time leaves two changes at that time. `same-time-twice`

## Pitfalls

- The OK button itself does not insert. Insert is behind the arrow next to it.
- The dialog opened from a label has no Insert.
