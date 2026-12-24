# Open a track in the piano roll

## What it does

Goes from the arrange view to the piano roll of one particular track.

## Ways in

- Double-click the name of a track: `double-click-name`

## Rules

- [observed] Double-clicking a track name shows the piano roll of that track, and notes drawn there go to it. `double-click-name`
- [observed] A single click on a name, or a double-click in the grid, stays in the arrange view and does not change which track the piano roll shows. `single-click-does-not-open`
- [observed] Needs a decision: double-clicking the conductor track also opens a piano roll, titled Conductor Track, where clicking with the pencil draws nothing. `conductor-track`

## Pitfalls

- Clicking a name once only highlights it.
