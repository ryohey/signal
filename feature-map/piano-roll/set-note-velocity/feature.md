# Change the velocity of selected notes in a dialog

## What it does

Changes how hard the selected notes are played, by typing a number in a dialog. The number can replace the velocity, be added to it, or multiply it.

## Ways in

- Select notes with the selection tool, right-click and choose Velocity: `context-menu`
- Select notes and choose Velocity in the Edit menu: `edit-menu`
- The Velocity item of the desktop app's own menu [unrecorded: replays run in a browser]

## Rules

- [observed] OK changes only the selected notes. By default the number replaces their velocity, and pitch, time and length stay. `context-menu`
- [observed] Add adds the number, which may be negative, to each selected note. `edit-menu`
- [observed] Multiply multiplies each velocity by the number, which may be a fraction. `multiply`
- [observed] The result stays between 1 and 127. `limits`
- [observed] Cancel closes the dialog and changes nothing. `cancel`
- [observed] Pressing Enter in the number field works like OK. One undo takes back the change, and one redo repeats it. `undo-and-redo`
- [observed] The field does not show the velocity of the selected note. It starts at 100 even after that note was set to 40. `starting-value`
- [observed] After a velocity is drawn in the control pane, the field starts at about that value. `starting-value-new-notes`
- [observed] With no note selected, Velocity cannot be chosen in the Edit menu. `disabled`

## Pitfalls

- With the pencil tool, right-clicking a note deletes it. Switch to the selection tool before opening the menu.
- The control pane also has a tab called Velocity, which is not this dialog.
