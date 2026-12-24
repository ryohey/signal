# Work without WebGL 2

## What it does

The piano roll, the control pane, the arrange view, and the tempo screen are drawn with WebGL 2. Where a browser or a graphics card only has WebGL 1, the app draws them in a simpler way. Everything can still be edited.

## Ways in

- Open the app where only WebGL 1 is available: `notes`, `drum-notes`, `ghost-notes`, `velocity-bars`, `controller-graph`, `arrange`, `tempo-graph`
- Open the app where there is no WebGL at all [unrecorded: a log can only take away WebGL 2]

## Rules

- [observed] Notes are drawn in the usual colors: blue, pale while selected, and faint with a low velocity. The box around the selected notes is tinted. `notes`
- [observed] Drum notes are drawn, and are pale while selected. `drum-notes`
- [observed] Notes of other tracks are gray, and can be hidden. `ghost-notes`
- [observed] The bars in the velocity tab are as high as the velocity and follow it. `velocity-bars`
- [observed] The points and lines of controllers and of the tempo are drawn, also for new points. `controller-graph`, `tempo-graph`
- [observed] The arrange view shows the notes and tints what is selected. `arrange`
- [observed] Notes can be drawn, moved, and deleted. `edit`
- [observed] Needs a decision: notes have no names on them, although Show Note Labels is checked in the settings. `no-note-labels`
- [observed] Needs a decision: a scale chosen with Show Scale is not marked in the background. `scale`
- [observed] Needs a decision: in the dark theme, the rows of the white and the black keys have the same color. In the light theme they differ. `rows`
- [observed] Needs a decision: the velocity bar of a selected note stays blue instead of turning pale. `selected-velocity`

## Pitfalls

- The empty background and the lines between beats have slightly other colors than with WebGL 2, so colors from logs of other features do not always apply here.
