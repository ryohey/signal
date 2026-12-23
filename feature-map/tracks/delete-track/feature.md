# Delete a track

## What it does

Removes a track with everything in it from the song. The arrange view can also delete tracks, which belongs to `arrange/manage-tracks`.

## Ways in

- Right click a track in the track list and choose Delete Track: `menu`

## Rules

- [observed] The notes and other events of the track are removed with it. Other tracks keep theirs. `menu`
- [observed] Afterwards the track that moved into its place is chosen, or the one above if it was the last. `next-is-chosen`
- [observed] The only remaining track cannot be deleted. Choosing Delete Track does nothing. `last-track-stays`
- [observed] Undo brings the track back with its contents, and redo deletes it again. `undo-and-redo`
- [observed] Needs a decision: right after deleting from the menu, the undo shortcut does nothing until something else is clicked. Undo in the Edit menu works. `undo-key-after-menu`

## Pitfalls

- Right clicking a track also chooses it.
- The Delete key does not delete a track.
