# Transpose notes

## What it does

Moves the selected notes up or down in pitch by a number of semitones. Times and lengths stay the same.

## Ways in

- Press the up or down arrow key, one semitone: `arrows`
- Press Shift and the up or down arrow key, one octave: `shift-arrows`
- Edit menu, +1 Oct or -1 Oct: `edit-menu`
- With the selection tool, right-click the piano roll and choose +1 Oct, -1 Oct or Transpose: `context-menu`
- Press T, type a number in the Transpose dialog and click OK: `dialog-key`
- Edit menu, Transpose: `dialog-menu`
- Press Enter in the dialog [unrecorded: the Enter of a replay has no effect in this dialog]

## Rules

- [observed] The arrow keys move the selected notes by a semitone, and by an octave with Shift. Unselected notes stay where they are. `arrows`, `shift-arrows`
- [observed] In the dialog, a positive number moves up and a negative number moves down, in semitones. `dialog-key`, `dialog-menu`, `context-menu`
- [observed] Closing the dialog with Close changes nothing. `close`
- [observed] Needs a decision: a note that would pass the highest or lowest pitch stops there while the others keep moving, so the intervals between the notes change. `top`, `bottom`
- [observed] One undo takes back one transposition, and redo repeats it. `undo`

## Pitfalls

- After notes have stopped at the highest or lowest pitch, transposing back does not restore their intervals. Use undo.
