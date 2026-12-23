# Duplicate notes

## What it does

Adds copies of the selected notes to the same track, in one step.

## Ways in

- Press Ctrl or ⌘ and D: `box-keys`, `click-then-keys`
- Edit menu, Duplicate: `edit-menu`
- With the selection tool, right-click the piano roll and choose Duplicate: `context-menu`
- With the selection tool, hold Ctrl or ⌘ and drag the selected notes: `mod-drag`

## Rules

- [observed] When the notes were selected with a box, the copies are placed one box width later, at the same pitches. The width of the box counts, not the length of the notes. `box-keys`, `edit-menu`, `context-menu`
- [observed] After duplicating, the copies are selected instead of the originals, so duplicating again continues after them. `again`
- [observed] Needs a decision: when a note was selected by clicking it, without a box, its copy is placed exactly on top of it. `click-then-keys`
- [observed] Dragging with Ctrl or ⌘ leaves the originals and moves copies to where they are dropped. `mod-drag`
- [observed] One undo removes all copies of one duplication, and redo brings them back. `undo`

## Pitfalls

- Copies placed on top of the originals cannot be told apart on the screen.
