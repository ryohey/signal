# Delete tempo points

## What it does

Removes the selected points of the tempo graph. The tempo before them then lasts longer.

## Ways in

- Select with the selection tool and press Delete: `delete-key`
- Select and press Backspace: `backspace`
- Press Mod+A and Delete: `select-all`
- Choose Select All and Delete in the Edit menu at the top: `edit-menu`
- The Delete of the desktop app menu [unrecorded: replays run in a browser]

## Rules

- [observed] Only the selected points are removed. `delete-key`
- [observed] The selection stays when switching to the pencil tool, and can still be deleted. `backspace`
- [observed] Mod+A selects all points. `select-all`
- [observed] Escape deselects. Delete with nothing selected changes nothing and is not a step for undo. `escape-deselects`
- [observed] Every point can be deleted, including the one at the start. The transport bar then shows 120. `delete-all`
- [observed] One undo brings back the deleted points, and one redo deletes them again. `undo-and-redo`
- [observed] Needs a decision: the point at the start can be deleted, which leaves the start without a point. `delete-first-point`

## Pitfalls

- Cutting with Mod+X also removes the points. It belongs to Cut, copy, paste and duplicate tempo points.
