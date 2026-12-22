# Change the color of a track

## What it does

Gives a track a color of its own, or takes it away.

## Ways in

- Right click a track in the track list, choose Change Track Color and click a color: `menu`

## Rules

- [observed] Clicking a color applies it to that track only and closes the dialog. The notes stay as they are. `menu`
- [observed] Close keeps the color, and Reset removes it. `reset-and-close`
- [observed] Needs a decision: changing the color is not an undo step. `no-undo-step`
- [observed] Needs a decision: undoing an earlier edit also takes the color change back, and redo brings both back. `earlier-undo-drops-color`

## Pitfalls

- The color shows only as a picture, such as the ring around the instrument icon.
