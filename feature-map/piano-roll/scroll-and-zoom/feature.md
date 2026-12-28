# Scroll and zoom the piano roll

## What it does

Changes which part of the song is on the screen: scrolls through time and pitch, and stretches or shrinks either direction. The song does not change.

## Ways in

- Turn the mouse wheel over the piano roll, up and down or sideways: `wheel`
- Hold Ctrl, ⌘ or Alt and turn the wheel to zoom in time: `zoom-wheel`
- Hold Ctrl or ⌘ together with Shift and turn the wheel sideways to zoom in pitch: `zoom-wheel`
- Click the arrows at the ends of the scroll bars: `scrollbar-buttons`
- Click the plus, minus and reset buttons next to the scroll bars: `zoom-buttons`
- Press Ctrl or ⌘ with an arrow key: `arrow-keys`
- Drag with the middle mouse button: `middle-drag`
- Drag a scroll bar [unrecorded: no step for dragging a scroll bar]
- On a touch screen, drag with two fingers: `two-fingers`
- On a touch screen, move two fingers apart or together: `pinch`
- On a phone, drag with one finger and the hand tool: `phone-hand`

## Rules

- [observed] The wheel scrolls in pitch when turned up or down, and in time when turned sideways. `wheel`
- [observed] Scrolling stops at the start of the song and at the lowest and highest keys. `scroll-limits`
- [observed] Zooming in time with the wheel, up zooms in and down zooms out. The time under the mouse stays roughly in place, so the left edge moves. `zoom-wheel`
- [observed] Zooming in pitch with the wheel, turning left shows more keys and turning right fewer. `zoom-wheel`
- [observed] Dragging with the middle button pulls the view along with the mouse, in time and pitch at once. `middle-drag`
- [observed] The scroll bar arrows move a small step. `scrollbar-buttons`
- [observed] The plus and minus buttons zoom one direction only, keeping the start of the view in place. Reset returns to the normal size. `zoom-buttons`
- [observed] Ctrl or ⌘ with the left or right arrow moves the view earlier or later, and with up or down towards higher or lower keys. `arrow-keys`
- [observed] Two fingers pull the view along with them and draw nothing. `two-fingers`
- [observed] Moving two fingers apart sideways zooms in time, and moving them apart up and down zooms in pitch. The place between the fingers stays roughly where it is. `pinch`
- [observed] The hand tool of a phone pulls the view along and draws nothing. `phone-hand`

## Pitfalls

- The arrow keys work after the piano roll was clicked. With the pencil tool that click draws a note, so the log uses the selection tool.
- A wheel step in a log must be aimed at a place that is still on the screen.
