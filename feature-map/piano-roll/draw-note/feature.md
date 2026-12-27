# Draw a note

## What it does

Adds a new note in the piano roll with the pencil tool, at the time and pitch where the pointer is pressed.

## Ways in

- With the pencil tool, click an empty place: `click-empty`
- With the pencil tool, press on an empty place and drag before letting go: `drag-while-drawing`
- Coming from the selection tool, switch to the pencil with its button or the 1 key first: `pencil-tool`
- On a touch screen, do the same with one finger: `finger`
- On a phone, choose the pencil and touch an empty place: `phone-tap`, `phone-length-and-pitch`

## Rules

- [observed] With the default settings, the new note starts at the grid line at or before the pointer, is one eighth note long, and has velocity 100. Other notes stay as they are. `click-empty`
- [observed] The new note is selected, so an arrow key moves it at once. `click-empty`
- [observed] Clicking an existing note, or an empty place with Shift held, adds nothing. `click-empty`
- [observed] Dragging while drawing moves the new note to another time and pitch. Its length does not change. `drag-while-drawing`
- [observed] Pressing Shift during that drag turns snapping off. `drag-while-drawing`
- [observed] The chosen grid sets both where a new note starts and how long it is. With snapping switched off, the note starts exactly at the pointer. `grid`
- [observed] After a note has been made longer or shorter by dragging its edge, new notes get that length instead of the grid length. `length-of-last-resize`
- [observed] After a velocity has been changed in the velocity tab, new notes get that velocity. `velocity-of-last-edit`
- [observed] On a rhythm track, a new note is a 32nd note long and starts at the nearest grid line, which may be after the pointer. `drum-track`
- [observed] The selection tool does not draw. `pencil-tool`
- [observed] The first time, the pencil is chosen. After that the piano roll and the tempo screen each start with the tool that was used last there. `tool-kept-after-reload`
- [observed] One undo removes the drawn note, and one redo brings it back. `undo-and-redo`
- [observed] On a phone, one finger scrolls after a song is opened, and draws nothing until the pencil is chosen. `phone-starts-with-hand`
- [observed] On a phone, the note is there as soon as the finger is down. Dragging sideways changes its length and dragging up or down its pitch, until the finger lets go. One undo removes it. `phone-length-and-pitch`, `phone-tap`

## Pitfalls

- Dragging while drawing does not stretch the note. To change its length, drag its edge afterwards.
- A click on an existing note selects it instead of drawing another one on top.
- The length of new notes can differ from the grid if a note was resized earlier.
