# Humanize a selection

## What it does

Makes the notes in a selected range of the arrange view sound less mechanical. The start, velocity and length of each note change by a random amount, up to the numbers set in a dialog. The range can cover several tracks.

## Ways in

- Drag to select a range, right-click and choose Humanize: `context-menu`
- Drag to select a range and choose Humanize in the Edit menu: `edit-menu`

## Rules

- [observed] OK changes the notes that start in the range, on every selected track. Notes outside the range stay, and so do controller events inside it. `context-menu`
- [observed] One undo takes back the change on all tracks. `context-menu`
- [observed] What is set to 0 in the dialog stays the same. `edit-menu`

## Pitfalls

- A note at the start of the range can move out of it. To try other numbers, undo first.
- With the default setting the range covers whole measures, even after a short drag.
