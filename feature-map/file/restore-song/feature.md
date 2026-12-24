# Restore unsaved work after a crash

## What it does

The app keeps a copy of a song with unsaved changes. When it is started again, it offers to restore that copy.

## Ways in

- Start the app again after leaving unsaved changes, then press Restore in the dialog: `restore`
- The warning of the browser when leaving a page with unsaved changes [unrecorded: replays get no such warning]

## Rules

- [observed] After a change and a wait of 11 seconds, a reload shows the dialog Restore Auto Saved Song. Restore brings back the song with the change. `restore`
- [observed] Delete closes the dialog, and the song is not offered again. `delete`
- [observed] Closing the dialog with Escape keeps the copy, and it is offered again at the next start. `dismiss`
- [observed] After saving a restored song, it is not offered again. `after-save`
- [observed] Restoring keeps the copy until the song is saved, so it is offered again when the app is reloaded right after Restore. `reload-after-restore`

## Pitfalls

- The copy is made every 10 seconds, so a log has to wait before it reloads.
- Saving removes the copy. Open the song with keepUnsaved, and do not check the song before the reload.
- The dialog shows the time of the copy, which differs on every run.
