# Draw controller events with the pencil

## What it does

Adds events to the graph of pitch bend or a controller by clicking or dragging with the pencil.

## Ways in

- Click in the graph: `click`
- Drag in the graph: `drag`
- On a touch screen, drag in the graph with one finger: `finger`

## Rules

- [observed] A click adds one event at the pointer. An event already at exactly that time gets the new value instead. `click`
- [observed] Needs a decision: a click does not snap to the grid, although a drag does. `click`
- [observed] A drag adds an event at each grid line it passes. The values follow the pointer, a little ahead of the line. One undo takes back the whole drag, and one redo repeats it. `drag`
- [observed] Dragging over existing events replaces them, in either direction. Other tabs stay the same. Holding Shift does not turn snapping off. `drag-over-events`
- [observed] Dragging from an existing point does not move it. It draws from there. `drag-from-point`
- [observed] The spacing of dragged events follows the grid setting. With snapping turned off they are much closer together. `grid-spacing`
- [observed] Pressing in the graph sends the value to the MIDI output. Dragging on from there sends nothing more. `preview` The hold pedal is only sent during playback: see playback/play-and-pause.
- [observed] Clicking at the very top of the pitch bend graph makes an event of 16383, the highest value. `pitch-bend-top`

## Pitfalls

- With the selection tool, dragging in the graph selects points and draws nothing.
- The line and curve buttons must be off: the pencil button next to the tabs has to be chosen.
