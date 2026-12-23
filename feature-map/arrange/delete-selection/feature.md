# Delete a selection

## What it does

Removes everything in a selected range of the arrange view: the notes, and changes such as volume.

## Ways in

- Select a range and press Delete: `delete-key`
- Press Backspace: `backspace-key`
- Right-click in the track rows and choose Delete: `context-menu`

## Rules

- [observed] Everything in the range is removed on all selected tracks. Other tracks and other times stay the same. `delete-key`
- [observed] One undo brings everything back across tracks, and one redo removes it again. `delete-key`
- [observed] Changes such as volume are removed together with the notes. Changes before the range stay. `changes-in-range`
- [observed] Needs a decision: deleting a range that includes the start of the song also removes the track name and instrument setting. The track is then listed under a default name. `first-measure`

## Pitfalls

- Keys only reach the arrange view after it was clicked.
