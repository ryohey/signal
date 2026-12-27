# Cut, copy and paste notes

## What it does

Copies the selected notes and pastes them at the playback position. Cut also removes the originals. Pitches and lengths stay the same.

## Ways in

- Press Ctrl or ⌘ with C, X or V: `keys`, `cut`
- Edit menu, Cut, Copy, Paste: `edit-menu`, `edit-menu-cut`
- With the selection tool, right-click the piano roll and choose Cut, Copy, Paste: `context-menu`, `context-cut`
- On a phone, Cut, Copy and Paste in the bar of the selection tool: `phone`, `phone-cut`
- On a phone, Paste in the menu at the top left, with any tool: `phone`

## Rules

- [observed] Copy does not change the song. Paste adds the copied notes at the playback position, at their pitches. `keys`, `paste-at-position`
- [observed] Cut removes the selected notes, and they can then be pasted. `cut`, `edit-menu-cut`, `context-cut`
- [observed] The place where the context menu is opened does not matter. Paste still goes to the playback position. `context-menu`
- [observed] Several notes keep their distances in time and pitch. When they were selected with a box, the start of the box goes to the playback position, so the empty time before the first note is kept. `several`
- [observed] Notes can be pasted into another track. `other-track`
- [observed] Pasting twice at the same position puts two identical notes on top of each other. `paste-twice`
- [observed] Pasted notes are not selected. The selection stays on the original notes. `paste-twice`
- [observed] A cut and a paste are each one undo step, and redo repeats them. `undo`

## Pitfalls

- With the pencil tool, a right-click on a note deletes it instead of opening a menu.
- Clicking the ruler or the piano roll moves the playback position, and so changes where the next paste goes.
