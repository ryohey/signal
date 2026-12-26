# Change the velocity of a selection

## What it does

Changes how hard the notes in a selected range of the arrange view are played, by typing a number in a dialog. The range can cover several tracks.

## Ways in

- Drag to select a range, right-click and choose Velocity: `context-menu`
- Drag to select a range and choose Velocity in the Edit menu at the top: `edit-menu`

## Rules

- [observed] OK replaces the velocity of the notes in the range, on every selected track. Notes outside the range or on other tracks stay. `context-menu`
- [observed] One undo takes back the change on all tracks, and one redo repeats it. `context-menu`
- [observed] Add adds the number, which may be negative, and Multiply multiplies by it, which may be a fraction. `add-and-multiply`
- [observed] The result stays between 1 and 127. `add-and-multiply`
- [observed] Only notes that start in the range are changed. A note that starts before it and still sounds inside it stays. `notes-starting-in-range`
- [observed] With no range selected, the right-click menu offers only Paste. `nothing-selected`

## Pitfalls

- With the default setting the range covers whole measures, even after a short drag.
- The number starts at 100. It is not the velocity of the selected notes.
