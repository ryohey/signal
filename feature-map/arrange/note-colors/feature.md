# Tell tracks and selections apart by their color

## What it does

The arrange view shows the notes of each track as thin blue lines in the row of the track. A selected range is tinted, the chosen track name is highlighted, and a red line marks the playback position.

## Ways in

- Open the arrange view: `blue-notes`
- Give a track a color in the piano roll, then open the arrange view: `track-color`
- Drag over rows to select a range: `selection`
- Click the name of a track: `track-row`
- Move the playback position with the ruler: `position-line`

## Rules

- [observed] The notes of every track are the same blue, drum tracks included. A low velocity or muting the track does not change it. `blue-notes`
- [observed] Needs a decision: a track with a color of its own is still drawn blue here, although its notes take that color in the piano roll. `track-color`
- [observed] A selected range is tinted in the rows it covers and not in other rows. Escape removes the tint. `selection`
- [observed] Dragging a range highlights the name of the track the drag started in. `selection`
- [observed] Clicking a track name highlights that name alone. `track-row`
- [observed] Needs a decision: the track chosen in the piano roll is not highlighted when the arrange view is opened. `track-row`
- [observed] The playback position is a red line across all rows. `position-line`

## Pitfalls

- Notes are very thin lines. Only a note near the middle of the pitch range lies on the point of a row that a log can check, as in the song middle-row.
