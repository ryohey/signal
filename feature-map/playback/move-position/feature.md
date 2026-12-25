# Move the playback position

## What it does

Puts the playback position at a chosen place in the song.

## Ways in

- Click the ruler at the top of the piano roll, arrange view or tempo screen: `ruler-click`, `other-screens`
- Click a time signature flag on the ruler: `time-signature-flag`
- Click a track's row in the arrange view: `arrange-click`
- Click in the piano roll or the control pane with the selection tool: `selection-tool-click`

## Rules

- [observed] A click on the ruler moves the position to the nearest grid line. The song is not changed. `ruler-click`
- [observed] With snapping to the grid turned off, the position goes to the clicked place. `grid-off`
- [observed] The ruler works the same way on all three screens. `other-screens`
- [observed] Moving the position during playback does not stop it; playback goes on from the new place. `while-playing`
- [observed] Clicking a time signature flag moves the position to that time signature. `time-signature-flag`
- [observed] A right click on the ruler opens a menu and does not move the position. `time-signature-flag`
- [observed] Clicking a row in the arrange view, or in the piano roll or control pane with the selection tool, moves the position to the grid near the click. `arrange-click`, `selection-tool-click`
- [observed] Moving the position while stopped sets the instrument, volume and pitch bend to what they are at that place in the song, also when they were set earlier. Playback from there also has the tempo of that place. `state-at-position`

## Pitfalls

- With the pencil tool, a click in the piano roll draws a note instead.
- A click on the ruler with Ctrl (⌘) or Alt sets a loop point instead.
