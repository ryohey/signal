# Change the tempo

## What it does

Changes the tempo from any point in the song. The tempo screen shows it as a graph to draw on, and the transport bar takes a number.

## Ways in

- On the tempo screen, click the graph with the pencil tool: `draw-with-pencil`
- On the tempo screen, drag across the graph with the pencil tool: `draw-a-ramp`
- On the tempo screen, drag a point with the selection tool: `drag-a-point`
- On the tempo screen, turn the mouse wheel over the graph: `mouse-wheel`
- Type a number into the BPM field of the transport bar: `type-in-transport-bar`
- On a touch screen, drag across the graph with one finger and the pencil tool: `finger`

## Rules

- [observed] Clicking an empty place adds a point. Clicking at the time of an existing point changes its value. `draw-with-pencil`
- [observed] Drawing across a range puts a point on every grid line and replaces the points that were there. `draw-a-ramp`
- [observed] When a point is dropped on another one, only the dragged point remains. `drag-point-over-another`
- [observed] One notch of the wheel changes the tempo in effect at that time by 1 BPM. `mouse-wheel`
- [observed] A number typed into the transport bar changes the tempo in effect at the playback position. Other points stay the same. `type-in-transport-bar`
- [observed] One undo takes back moving a point, and one redo repeats it. `undo-and-redo`
- [observed] The number typed into the transport bar is applied on Enter or when the field loses focus, and is one step for undo. `type-in-transport-bar`, `type-and-enter`, `undo-after-typing`
- [observed] Escape in the transport bar throws away what was typed. `type-and-escape`
- [observed] Keys such as Mod+Z work right after Enter in the transport bar. `undo-key-after-enter`
- [observed] Moving the playback position onto a point shows its tempo in the transport bar and does not change the song. `playhead-on-a-point`

## Pitfalls

- The wheel does nothing exactly on the circle of a point. Turn it a little away from the circle.
- Values drawn with a drag depend slightly on how fast the mouse moves. The first value can differ from the place where the drag began.
- Values set on the graph can be off by about 0.5 BPM because of the pixel size.
