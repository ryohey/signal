# Quantize a selection

## What it does

Snaps the notes in a selected range of the arrange view to the grid.

## Ways in

- Select a range and choose Quantize in the Edit menu at the top: `edit-menu`

## Rules

- [observed] The starts of the notes snap to the grid chosen in the toolbar, by default whole measures. Their lengths stay. `edit-menu`
- [observed] One undo takes back the change. `edit-menu`

## Pitfalls

- The Q key and the right-click menu do not quantize in the arrange view.
- The menu bar of the desktop app has Quantize too. It belongs to Edit from the menu bar.
