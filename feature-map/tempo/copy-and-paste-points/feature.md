# Cut, copy, paste and duplicate tempo points

## What it does

Copies or cuts the selected tempo points and pastes them at the playback position, or duplicates them after the selection.

## Ways in

- Select with the selection tool, then press Mod+C and Mod+V: `copy-and-paste`
- Press Mod+X to cut, then Mod+V: `cut-and-paste`
- Press Mod+D to duplicate: `duplicate`
- Choose Cut, Copy, Paste or Duplicate in the Edit menu at the top: `edit-menu`, `edit-menu-duplicate`
- The Cut, Copy and Paste of the desktop app menu [unrecorded: replays run in a browser]

## Rules

- [observed] Paste puts the first copied point at the playback position and keeps the distances. Mod+V also pastes right after a click on the ruler. `copy-and-paste`
- [observed] One undo takes back one paste, and one redo repeats it. `copy-and-paste`
- [observed] The pasted points are not selected. The copied ones stay selected. `paste-keeps-selection`
- [observed] Cut removes the selected points. Undo takes back the paste first, then the cut. `cut-and-paste`
- [observed] A pasted point replaces a point at the same time. `paste-replaces-a-point`
- [observed] With nothing selected, the Edit menu offers only Paste and Select All, besides Undo and Redo. `edit-menu`
- [observed] Needs a decision: Duplicate puts the first copy on the time of the last selected point, which is overwritten. The copies become the selection. `duplicate`
- [observed] Needs a decision: with a single point selected, Duplicate changes nothing. It adds no step for undo. `duplicate-one-point`

## Pitfalls

- Clicking or dragging on an empty place of the graph with the selection tool replaces the selection.
- Clicking a point to select it counts as a step for undo. Select with a box when the number of undo steps matters.
