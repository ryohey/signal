# Scroll and zoom the tempo screen

## What it does

Changes which part of the song the tempo graph shows. There is no zoom on this screen.

## Ways in

- Press the arrows of the scroll bar below the graph: `scrollbar-arrows`
- Drag in the graph with the middle button: `wheel-and-middle-drag`
- Drag the thumb of the scroll bar [unrecorded: no step for the thumb]
- On a touch screen, drag with two fingers: `two-fingers`

## Rules

- [observed] The arrows move the view a little back or forward, also past the end of the song. It does not go before the start. `scrollbar-arrows`
- [observed] The tempo screen keeps its own position. Scrolling it does not move the arrange view, and it is still there after visiting another screen. `own-position`
- [observed] Dragging with the middle button moves the graph along with the pointer. Turning the wheel over the graph neither scrolls nor zooms. `wheel-and-middle-drag`
- [observed] Two fingers pull the graph along with them and change no tempo. `two-fingers`

## Pitfalls

- Turning the wheel over the graph, also well above the tempo line, changes the tempo instead of moving the view.
