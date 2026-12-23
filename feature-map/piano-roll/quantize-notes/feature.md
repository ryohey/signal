# Quantize notes

## What it does

Moves the start of each selected note to the nearest grid line. Lengths and pitches stay the same.

## Ways in

- Select notes and press Q: `keys`
- Edit menu, Quantize: `edit-menu`
- With the selection tool, right-click the piano roll and choose Quantize: `context-menu`

## Rules

- [observed] Each start moves to the nearest grid line, earlier or later. Exactly halfway, it moves later. Length and pitch stay the same, so the end of a note can be off the grid. `keys`
- [observed] Only selected notes are quantized. `selected-only`
- [observed] The grid is the one chosen in the toolbar. `coarse-grid`
- [observed] Quantize works even when snapping is turned off. `snap-off`
- [observed] One undo takes back one quantize, and redo repeats it. `undo`

## Pitfalls

- Turning snapping off does not turn quantizing off.
