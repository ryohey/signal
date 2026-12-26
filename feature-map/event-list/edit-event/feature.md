# Edit an event as numbers

## What it does

Shows the events of the track being edited as a list next to the piano roll, with their time, kind, duration, and value, and lets you type new numbers or text into them.

## Ways in

- Open the event list with its button in the toolbar, type into a Value or Duration cell, and leave the cell: `value-and-duration`
- Type into a Tick cell: `tick`
- Type into a Number cell: `number`
- Leave a cell with Enter, Tab, or Escape: `leave-field`

## Rules

- [observed] The Value of a note is its velocity and the Duration is its length. The Value of a controller event is its value. `value-and-duration`
- [observed] The Number of a note is its pitch, shown as a name such as F#3. A name or a note number can be typed. The Number of a controller event is the controller. `number`
- [observed] A new Tick moves the event and the list stays in time order. A negative Tick becomes 0. `tick`
- [observed] Numbers outside the range are brought to the nearest limit: a velocity is at least 1 and a volume at most 127. Text that is not a number changes nothing. `limits`
- [observed] A pitch bend can be typed up to 16383, the highest value. `limits`
- [observed] Enter and Tab keep the typed value. `leave-field`
- [observed] Escape drops the typed value. `leave-field`
- [observed] The name of the track is a row of the list, and editing it renames the track. `track-name`
- [observed] While notes are selected, the list shows only those. `selected-notes`
- [observed] An edit in the list is a step for undo. `undo`

## Pitfalls

- The new value takes effect when the cell is left, not while typing.
- Rows move when a Tick changes, so a row number may then mean another event.
