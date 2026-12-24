# Change the color of a track

## What it does

Gives a track a color of its own, or takes it away.

## Ways in

- Right click a track in the track list, choose Change Track Color and click a color: `menu`

## Rules

- [observed] Clicking a color applies it to that track only and closes the dialog. The notes in the song stay as they are. `menu`
- [observed] In the piano roll the notes of the track take on the color. Close keeps it, and Reset makes them blue again. `note-takes-color`
- [observed] Close keeps the color, and Reset removes it. `reset-and-close`
- [observed] Changing the color is a step for undo. `undo`

## Pitfalls

- The color shows only as a picture, such as the notes in the piano roll and the ring around the instrument icon.
