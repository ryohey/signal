# Duplicate a selection

## What it does

Copies what is in a selected range of the arrange view and places the copy directly after the range, on the same tracks.

## Ways in

- Select a range and press Mod+D: `keys-repeat-and-undo`
- Right-click in the track rows and choose Duplicate: `context-menu`
- Choose Duplicate in the Edit menu at the top: `edit-menu`

## Rules

- [observed] The selection moves to the copy, so pressing again adds another copy after it. `keys-repeat-and-undo`
- [observed] All selected tracks are copied, and other tracks stay the same. `keys-repeat-and-undo`
- [observed] One undo takes back one duplication, and one redo repeats it. `keys-repeat-and-undo`
- [observed] The copy starts where the range ends, however long the range is, and notes keep their places within the measure. `range-length-and-existing-notes` `context-menu`
- [observed] Changes such as volume are copied with the notes. Notes already at the destination stay. `range-length-and-existing-notes`

## Pitfalls

- The distance to the copy is the length of the selected range, not of the notes in it. With the default setting, the range is whole measures.
