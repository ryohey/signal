# Humanize notes

## What it does

Makes notes sound less mechanical. The start, velocity and length of each selected note change by a random amount, up to the numbers set in a dialog.

## Ways in

- With the selection tool, right-click the selected notes and choose Humanize: `context-menu`
- Select notes and choose Humanize in the Edit menu: `edit-menu`
- Choose Humanize in the menu bar of the desktop app: see the feature desktop/edit-menu [unrecorded: belongs to that feature]

## Rules

- [observed] The dialog has three numbers: timing and duration in ticks, and velocity. In a song with 480 ticks per quarter note, each starts at 10. `context-menu`
- [observed] OK changes only the selected notes. Pitch stays. `context-menu`
- [observed] Each note gets its own random amount, earlier or later, for each of the three. What is set to 0 stays the same. `edit-menu`
- [observed] Pressing Enter in a field works like OK. One undo takes back the change, and one redo repeats it. `undo-and-redo`
- [observed] The dialog opens with the numbers that were applied last. `remembers-values`
- [observed] Cancel closes the dialog, changes nothing, and forgets the numbers that were typed. `cancel`
- [observed] With no note selected, Humanize cannot be chosen in the Edit menu. `disabled`

## Pitfalls

- Applying it twice adds up. To try other numbers, undo first.
- Repeated notes of the same pitch keep their order and do not begin to overlap, so they may change less than the numbers allow. The tests of `humanizeNotes` in `packages/core` cover this.
- Replays always get the same random numbers. In the real app, the result is different every time.
