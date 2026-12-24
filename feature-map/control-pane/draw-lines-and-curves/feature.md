# Draw lines and curves of controller events

## What it does

Fills a part of the graph of pitch bend or a controller with events that rise or fall along a straight line or a curve, from where the drag starts to where it ends.

## Ways in

- Choose the line button next to the tabs and drag: `line`
- Choose the curve button and drag: `curves`
- Pick Acceleration Curve or Deceleration Curve from the arrow next to the curve button: `curves`
- Turn the mouse wheel on the curve button to change the kind of curve: `curve-wheel`
- On a touch screen, drag with one finger: `finger`

## Rules

- [observed] A line puts an event at each grid line, with evenly spaced values. One undo takes back the whole line, and one redo repeats it. `line`
- [observed] A line can be drawn from right to left. It replaces the events it passes. `line-backward`
- [observed] A click with the line tool adds one event on the grid line before the pointer. `line-click`
- [observed] An acceleration curve starts flat and ends steep. A deceleration curve does the opposite. Drawing again over the same part replaces the values. `curves`
- [observed] The wheel changes the kind of curve and also chooses the curve tool. `curve-wheel`
- [observed] With snapping turned off, events are still one grid step apart, but they start where the drag starts. `snap-off`
- [observed] With the selection tool nothing is drawn. The chosen line tool is still chosen after going back to the pencil and changing the tab. `selection-tool`

- [observed] The line and curve buttons are there with the pencil tool on a controller tab. They are gone with the selection tool and on the Velocity tab. `buttons`

## Pitfalls

- The line and curve buttons are only there with the pencil tool, and not on the Velocity tab.
- Nothing is added until the mouse button is let go.
