# Delete events from the list

## What it does

Removes events of the track being edited through their rows in the event list.

## Ways in

- Click the name of the kind in a row, then press Delete: `delete-key`
- Click the name of the kind in a row, then press Backspace: `backspace-key`
- Right-click a row and choose Delete: `context-menu`
- Click a row, click another with Shift to select the rows between them too, then press Backspace: `several`

## Rules

- [observed] Only the events of the selected rows are removed. The next row is selected, so pressing Delete again removes that one. `delete-key`, `context-menu`, `several`
- [observed] After the last row is removed, the row before it is selected. `last-row`
- [observed] A note row can be deleted like any other row. `note-row`
- [observed] While the cursor is in a cell that can be typed into, Delete does not remove the event. `field-focused`
- [observed] The track name row can be deleted, which leaves the track without a name. `track-name-row`
- [observed] Deleting is one step for undo, also for several rows, and the undo keys work right after it. `undo`, `several`

## Pitfalls

- Click the Event column. Clicking a number puts the cursor into that cell.
