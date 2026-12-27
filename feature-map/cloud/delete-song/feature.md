# Delete a song from the cloud

## What it does

Removes a stored song from the account, from the dialog of cloud files.

## Ways in

- In the dialog Files, press the button with three dots next to a song and choose Delete: `delete-from-list`

## Rules

- [observed] Delete removes the song at once, without asking. The dialog stays open and the list no longer shows it. A message says that the song was deleted. `delete-from-list`
- [observed] Deleting another song leaves the current song and the other stored songs as they are. `delete-from-list`
- [observed] Deleting the song that is open keeps its notes on the screen. It is no longer stored: Save As, Rename, and Publish cannot be chosen. `delete-open-song`
- [observed] Needs a decision: after deleting the open song that had no changes, New does not ask, so the song can be dropped without a warning. Save can be chosen, and stores it again as a new song. `delete-open-song`
- [observed] If the deleted song had unsaved changes, Save can be chosen and stores it again as a new song. `delete-open-song-with-changes`

## Pitfalls

- The message about the deletion is hidden from checks while the dialog is open.
- Open asks about unsaved changes first. Answering No keeps them in the editor until another song is opened.
