# Change the order of tracks

## What it does

Moves a track to another place in the track list. The order is part of the song.

## Ways in

- Drag a track onto another one in the track list: `drag`
- On a touch screen, rest a finger on a track, then drag it onto another one: `finger`

## Rules

- [observed] A dragged track takes the place of the track it is dropped on, and its contents move with it. `drag`
- [observed] The dragged track becomes the chosen one. `drag`
- [observed] Tracks keep their channels when the order changes. `drag-down`
- [observed] Changing the order can be undone. `undo-step`
- [observed] Undo puts the old order back and keeps earlier edits. Redo brings the new order back. `undo-and-redo`

## Pitfalls

- Pressing a track to drag it also chooses it.
