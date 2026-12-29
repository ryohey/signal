# Select notes

## What it does

Selects notes in the piano roll, so that one operation (such as transposing or deleting) works on all of them. Selecting alone does not change the song.

## Ways in

- With the selection tool, drag a box over the notes: `selection-box`
- With the pencil tool, drag a box while holding Shift: `shift-drag-box`
- With the pencil tool, click a note: `shift-click`
- With the pencil tool, Shift-click a note to add it to or remove it from the selection: `shift-click`, `shift-click-off`
- Press Ctrl or ⌘ and A: `select-all`
- Edit menu, Select All: `menu-all`
- Press the right or left arrow key: `arrow-next`, `arrow-prev`
- Edit menu, Select Next or Select Previous: `menu-next`, `menu-prev`
- Right-click a piano key and choose Select Notes of This Pitch: `piano-key`
- On a touch screen, drag a box with one finger and the selection tool: `finger`
- On a phone, tap a note or drag a box with the selection tool: `phone-tap`, `phone-bar`
- On a phone, Select All in the menu at the top left: `phone-select-all`

## Rules

- [observed] A box selects the notes inside its times and pitches. `selection-box`, `pitch-range`
- [observed] A note that is only partly inside the times of the box is selected too. `partial-overlap`
- [observed] Dragging the box to the edge of the view scrolls the view for as long as the pointer stays there, and the box grows with it. `scroll-at-edge`
- [observed] A new box replaces the selection. `new-box`
- [observed] Holding Shift and clicking another note adds it to the selection. `shift-click`
- [observed] Holding Shift and clicking a selected note removes it from the selection. `shift-click-off`
- [observed] Select All selects every note of the current track and none of other tracks. `select-all`, `menu-all`
- [observed] Select Notes of This Pitch selects every note of the clicked pitch in the current track, and replaces the selection. `piano-key`
- [observed] The right and left arrow keys select the next or previous note alone. At the last or first note the selection stays there. `arrow-next`, `arrow-prev`
- [observed] Escape clears the selection. `escape`
- [observed] Needs a decision: with the selection tool, clicking a note without dragging does not select it, and clears the current selection. `selection-click`
- [observed] After a box was dragged with a finger, the Edit menu works on the selected notes. `finger`
- [observed] On a phone, a bar with Cut, Copy, Paste, Duplicate and Delete is there as long as the selection tool is chosen, and not with the other tools. Its last button opens a menu with the rest, such as Transpose and Velocity. `phone-bar`

## Pitfalls

- Keys such as Ctrl or ⌘ and A only work after the piano roll has been clicked.
- With the selection tool, dragging from the box around selected notes moves or resizes them instead of starting a new box.
