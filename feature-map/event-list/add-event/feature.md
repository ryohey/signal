# Add an event to the list

## What it does

Adds an event to the track being edited, from the event list. The new row can be typed into right away.

## Ways in

- Click the button with a plus next to the header Event and choose a kind: `note`, `at-playhead`
- Right-click a row and choose Duplicate: `context-menu`
- Click the name of the kind in a row, then press Insert: `insert-key`
- Click a row, click another with Shift, right-click one of the selected rows and choose Duplicate: `duplicate-several`

## Rules

- [observed] The new event is on the tick of the selected row, or of the row with the cursor in a cell. Later events stay where they are. `note`
- [observed] When there is no such row, the new event is at the playhead. `at-playhead`
- [observed] A new instrument change repeats the instrument in effect, and a new control change is a modulation of 0, so neither changes the sound until it is edited. `at-playhead`
- [observed] A copy is on the same tick as the original, with the same values. `insert-key`, `context-menu`
- [observed] The track name cannot be duplicated, cut or copied. Among several rows it is skipped. `insert-key`, `context-menu`, `duplicate-several`
- [observed] The copies of several events are selected. `duplicate-several`
- [observed] The conductor track offers only a tempo change. `conductor-track`
- [observed] While notes are selected and the list shows only those, adding an event clears the selection, so that the new event is in the list. Undo brings the selection back. `selected-notes`

## Pitfalls

- A new note is a C4. If it overlaps another C4, saving the song before the pitch is changed cuts the lengths differently, because MIDI files cannot tell the two apart.
