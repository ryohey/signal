# Change the order of tracks

## What it does

Moves a track to another place in the track list. The order is part of the song.

## Ways in

- Drag a track onto another one in the track list: `drag`

## Rules

- [observed] A dragged track takes the place of the track it is dropped on, and its contents move with it. `drag`
- [observed] The dragged track becomes the chosen one. `drag`
- [observed] Tracks keep their channels when the order changes. `drag-down`
- [observed] Needs a decision: changing the order is not an undo step. `no-undo-step`
- [observed] Needs a decision: undoing an earlier edit also puts the old order back, and redo brings both back. `earlier-undo-drops-order`

## Pitfalls

- Pressing a track to drag it also chooses it.
