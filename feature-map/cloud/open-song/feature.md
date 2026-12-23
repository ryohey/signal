# Open a song from the cloud

## What it does

While signed in, Open shows the dialog Files with the songs stored in the account. Choosing one replaces the current song. New starts an empty song that is not stored yet.

## Ways in

- Choose Open in the File menu, then click a song: `open-from-list`
- Press Ctrl or ⌘ and O, or Alt and O: `shortcuts`
- Choose New in the File menu: `new-song`
- Press Ctrl or ⌘ and N, or Alt and N: `new-song-shortcuts`
- Sort the list by date, and choose between the date of creation and of the last change: `sort-by-date`
- Sort the list by name, by clicking Name: `sort-by-name`

## Rules

- [observed] With no stored song, the dialog says No files. `open-from-list`
- [observed] Clicking a song opens it and closes the dialog. Later saves update that song. `open-from-list`
- [observed] Close closes the dialog. `shortcuts`
- [observed] The list starts with the song created last on top. Saving a song does not move it. `sort-by-date`
- [observed] The first click on Name sorts from Z to A, the next one from A to Z. `sort-by-name`
- [observed] Needs a decision: choosing Created or Modified in the small menu of the date column closes the menu, and also reverses the direction of the sorting. `sort-by-date`
- [observed] With unsaved changes, Open and New in the menu first ask "Do you want to save your changes to the song?". Cancel keeps the song. No drops the changes. Yes saves them and goes on. `unsaved-asks-first`, `new-song`
- [observed] Yes on a song that has no name first asks for one. `new-song`
- [observed] Needs a decision: with unsaved changes, the shortcuts for New ask a different question than the menu. It is the warning of the browser that edits have not been saved, which offers no way to save them. `new-song-shortcuts`

## Pitfalls

- The dates in the list are those of the real clock.
- Keys do nothing right after a dialog was closed, until something on the screen is clicked.
