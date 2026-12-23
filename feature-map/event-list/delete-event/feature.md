# Delete an event from the list

## What it does

Removes one event of the track being edited through its row in the event list.

## Ways in

- Click the name of the kind in a row, then press Delete: `delete-key`
- Click the name of the kind in a row, then press Backspace: `backspace-key`

## Rules

- [observed] Only the event of that row is removed. Pressing Delete again removes nothing more. `delete-key`
- [observed] A note row can be deleted like any other row. `note-row`
- [observed] While the cursor is in a cell that can be typed into, Delete does not remove the event. `field-focused`
- [observed] The track name row can be deleted, which leaves the track without a name. `track-name-row`
- [observed] Needs a decision: right after deleting, the undo keys do nothing until you click somewhere else. `undo`
- [observed] Needs a decision: deleting is not an undo step of its own. The next undo takes back the step before it and brings the deleted event back with it. `undo`

## Pitfalls

- Click the Event column. Clicking a number puts the cursor into that cell.
