# Cut, copy, paste and duplicate controller events

## What it does

Copies or cuts the selected points of the control pane and pastes them at the playback position, or duplicates them after the selection.

## Ways in

- Select with the selection tool, then press Mod+C and Mod+V: `copy-and-paste`
- Press Mod+X to cut, then Mod+V: `cut-and-paste`
- Press Mod+D to duplicate: `duplicate`
- Right-click and choose Copy and Paste: `context-menu`
- Right-click and choose Duplicate or Cut: `context-menu-cut-and-duplicate`
- The Cut, Copy and Paste of the desktop app menu [unrecorded: replays run in a browser]

## Rules

- [observed] Paste puts the first copied point at the playback position and keeps the distances. It replaces points at the same times. The pasted points are not selected. `copy-and-paste`
- [observed] Cut removes the selected points, and they can be pasted elsewhere. `cut-and-paste`
- [observed] With the selection tool, right-clicking the graph moves the playback position there, so Paste from the menu puts the points where you right-clicked. `context-menu`
- [observed] Right-clicking a point outside the selection selects only that point. `context-menu-cut-and-duplicate`
- [observed] Points can only be pasted into the controller they were copied from. `other-controller`
- [observed] One undo takes back one paste, and one redo repeats it. `undo-and-redo`
- [observed] Needs a decision: Duplicate puts the first copy on the time of the last selected point, which is overwritten. The copies become the selection. With a single point selected, nothing changes. `duplicate`
- [observed] Needs a decision: with the pencil tool, right-clicking the graph to open the menu also draws an event there. `pencil-right-click`

## Pitfalls

- Keys go to the part of the screen clicked last. After clicking the ruler, Mod+V does not paste into the control pane.
- Clicking the graph with the selection tool moves the playback position and clears the selection.
