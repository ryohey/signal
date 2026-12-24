# Scroll and zoom the arrange view

## What it does

Changes which part of the song the arrange view shows, and how large it is drawn.

## Ways in

- Press the arrows of the scroll bar: `scrollbar-buttons`
- Drag in the grid with the middle button: `middle-drag`
- Press the plus, minus and dot buttons next to the horizontal scroll bar: `zoom-buttons`
- Turn the wheel over the grid while holding Ctrl (⌘) or Alt: `modifier-wheel`
- Turn the wheel over the grid: `plain-wheel`
- Scroll or zoom the tracks up and down with the vertical scroll bar and its buttons, or with the wheel while holding Shift and Ctrl [unrecorded: the view check does not tell which tracks are shown or how tall they are]
- Press Ctrl (⌘) with the up or down arrow key to scroll the tracks [unrecorded: the view check does not tell which tracks are shown]
- Drag the thumb of a scroll bar [unrecorded: no step for the thumb]
- On a touch screen, drag with two fingers, or move them apart or together: `two-fingers`

## Rules

- [observed] The arrows of the horizontal scroll bar move the view a little back or forward. It does not go before the start of the song. `scrollbar-buttons`
- [observed] The view can be scrolled past the end of the song. `past-the-end`
- [observed] Dragging with the middle button moves the song along with the pointer, and stops at the start of the song. `middle-drag`
- [observed] Plus zooms in, minus zooms out, and the dot returns to the zoom the view started with. `zoom-buttons`
- [observed] The wheel with Ctrl (⌘) or Alt zooms in when turned up and out when turned down. The place under the pointer stays where it is, unless that would show something before the start. `modifier-wheel`
- [observed] Turning the wheel without a key scrolls the arrange view. Turned sideways, it moves through the song. `plain-wheel`
- [observed] Two fingers pull the view along with them and keep the selection as it is. Moving them apart sideways zooms in. `two-fingers`

## Pitfalls

- Zooming and scrolling do not change the song.
