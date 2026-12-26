# Transpose a selection

## What it does

Moves the notes in a selected range of the arrange view up or down in pitch by a number of semitones. Drum tracks stay as they are.

## Ways in

- Right-click in the track rows and choose +1 Oct or -1 Oct: `menu-octave`
- Press T and type a number of semitones: `key-dialog`
- Right-click and choose Transpose: `menu-dialog-and-undo`
- Choose +1 Oct, -1 Oct or Transpose in the Edit menu at the top: `edit-menu`

## Rules

- [observed] Notes in the range on all selected tracks change, except on the drum track, where a pitch is a different drum. Notes outside the range stay. `key-dialog`
- [observed] Only pitch changes. Times, lengths and changes such as volume stay. `menu-octave`
- [observed] The range stays selected, so it can be transposed again. `menu-octave`
- [observed] Close leaves the notes as they were. `close-dialog`
- [observed] One undo takes back one transposition, and one redo repeats it. `menu-dialog-and-undo`
- [observed] Needs a decision: a note that would pass the highest pitch stops there while the others move on, so intervals are lost and notes can end up identical. Transposing back does not restore them. `pitch-limits`

## Pitfalls

- A negative number transposes down.
- The T key opens the dialog even when nothing is selected.
