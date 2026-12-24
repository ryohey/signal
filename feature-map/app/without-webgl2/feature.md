# Work without WebGL 2

## What it does

The piano roll, the control pane, the arrange view, and the tempo screen are drawn with WebGL 2. Where a browser or a graphics card only has WebGL 1, the app draws them with WebGL 1. Everything looks the same and can be edited.

## Ways in

- Open the app where only WebGL 1 is available: `notes`, `drum-notes`, `ghost-notes`, `velocity-bars`, `controller-graph`, `arrange`, `tempo-graph`
- Open the app where there is no WebGL at all [unrecorded: a log can only take away WebGL 2]

## Rules

- [observed] Notes are drawn in the usual colors: blue, pale while selected, and faint with a low velocity. The box around the selected notes is tinted. `notes`
- [observed] Notes have their names on them, unless Show Note Labels is turned off in the settings. `note-labels`
- [observed] The rows of the white and the black keys have different colors, in the dark and in the light theme. `rows`
- [observed] A scale chosen with Show Scale is marked in the background until Hide Scale is chosen. `scale`
- [observed] Drum notes are drawn, and are pale while selected. `drum-notes`
- [observed] Notes of other tracks are gray, and can be hidden. `ghost-notes`
- [observed] The bars in the velocity tab are as high as the velocity and follow it. `velocity-bars`
- [observed] The velocity bar of a selected note is pale. `selected-velocity`
- [observed] The points and lines of controllers and of the tempo are drawn, also for new points. `controller-graph`, `tempo-graph`
- [observed] The arrange view shows the notes and tints what is selected. `arrange`
- [observed] Notes can be drawn, moved, and deleted. `edit`

## Pitfalls

- The edges of the letters in note names are drawn slightly differently than with WebGL 2.
