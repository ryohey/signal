# Delete notes

## What it does

Removes notes from the song in the piano roll, one at a time or several at once.

## Ways in

- Select a note and press Delete, Backspace, or cut it (Ctrl or ⌘ + X): `delete-key`
- With the selection tool, draw a box around notes and press Delete: `delete-selected-notes`
- With the pencil tool, right-click a note, or hold the right button and sweep across notes: `right-click`
- With the selection tool, right-click the piano roll and choose Delete from the menu: `context-menu`
- Select a note and choose Delete in the Edit menu at the top: `edit-menu`
- Open the event list, click the row of a note and press Delete: `event-list`
- Delete in the menu of the desktop app [unrecorded: needs the desktop app]

## Rules

- [observed] Only the selected notes are removed. Other notes keep their time, pitch and length. `delete-key`
- [observed] Several selected notes go at once. Other tracks, and the instrument and expression settings of the same track, stay. `delete-selected-notes`
- [observed] With the pencil tool, the right button removes a note without selecting it first, and one sweep can remove several. `right-click`
- [observed] With nothing selected, for example after pressing Escape, the Delete key removes nothing. `nothing-selected`
- [observed] One undo brings back everything removed by one press of Delete, and one redo removes it again. `undo-and-redo`, `delete-selected-notes`
- [observed] Needs a decision: pressing Delete after drawing a selection box around no notes removes nothing but still counts as a step to undo. The first undo then seems to do nothing, and a second one is needed to bring back the note removed before. `empty-box-adds-undo`

## Pitfalls

- With the selection tool, right-clicking a note does not remove it. It opens the menu, and does not select the note either.
- A sweep with the right button removes only the notes the pointer actually passes over.
- Cutting also removes the notes. Whether they can be pasted back belongs to Cut, copy and paste notes.
