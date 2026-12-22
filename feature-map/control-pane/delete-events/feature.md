# Delete controller events

## What it does

Removes the selected points of the control pane.

## Ways in

- Select points with the selection tool and press Delete: `delete-key`
- Click a point and press Backspace: `backspace`
- Right-click and choose Delete: `context-menu`
- Delete an event in the event list [unrecorded: belongs to event-list/delete-event]

## Rules

- [observed] All selected points are removed. Other points and other controllers stay. `delete-key`
- [observed] Escape clears the selection, so Delete then removes nothing. `escape-deselects`
- [observed] One undo brings back everything that was deleted at once, and one redo removes it again. `undo-and-redo`
- [observed] Needs a decision: the selection survives switching to another controller tab, and Delete then removes the points that are no longer shown. `hidden-selection`

## Pitfalls

- Cut also removes points. It is described in control-pane/copy-and-paste-events.
