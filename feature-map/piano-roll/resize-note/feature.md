# Change the length of a note

## What it does

Makes notes in the piano roll longer or shorter, by moving either their end or their start. Pitch and velocity stay the same. Works on one note or on several selected notes at once.

## Ways in

- With the pencil tool, drag the right edge of a note: `drag-right-edge`
- With the pencil tool, drag the left edge of a note: `drag-left-edge`
- With the selection tool, draw a box around notes, then drag the left or right edge of the box: `drag-selection-edge`
- Open the event list and type a new number for the duration of a note: `event-list`
- On a touch screen, drag an edge of a note or of the selection box with one finger: `finger`, `finger-on-selection`
- On a phone, touch any part of a note with the pencil and drag sideways: `phone-pencil`
- On a phone, touch any part of a note with the resize tool and drag sideways: `phone-resize-tool`

## Rules

- [observed] Dragging the right edge moves only the end of the note. The end snaps to the nearest grid line, and moving the pointer up or down does not change the pitch. `drag-right-edge`
- [observed] Dragging the left edge moves the start, and the end stays where it is. `drag-left-edge`
- [observed] A drag cannot make a note shorter than one grid step, even when the pointer goes past the other end. `shortest-length`
- [observed] Pressing Shift during the drag turns snapping off. The note can then be as short as 10 ticks. `shift-ignores-grid`, `shortest-length`
- [observed] A note with an end between grid lines goes back onto a grid line when its edge is dragged without Shift. `shift-ignores-grid`
- [observed] Dragging an edge of the selection box moves that side of every selected note by the same amount. `drag-selection-edge`
- [observed] With several notes selected using the pencil tool (Shift and click), dragging the edge of one changes all of them by the same amount. `several-notes`
- [observed] When the left edges of several notes are dragged toward the start of the song, all of them stop as soon as the first one reaches it. `several-notes`
- [observed] The event list takes any length typed in, whether or not it fits the grid. `event-list`
- [observed] One undo takes back one whole drag, and one redo repeats it. `undo-and-redo`
- [observed] On a phone, the pencil always moves the end of a note, to make it longer or shorter. `phone-pencil`
- [observed] On a phone, the resize tool moves the end when the finger goes right and the start when it goes left, so it only makes notes longer. `phone-resize-tool`

## Pitfalls

- Grabbing the middle of a note moves it instead.
- With the selection tool, a single note cannot be stretched before it is selected. Dragging from its edge changes nothing in the song.
- A length set by dragging also becomes the length of notes drawn afterwards (see Draw a note).
