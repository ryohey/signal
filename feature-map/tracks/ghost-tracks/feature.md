# Show the notes of other tracks

## What it does

The piano roll can show the notes of other tracks in gray behind the notes of the chosen track. Each track has a layers button that turns this on or off for it.

## Ways in

- The layers button of a track: `button`
- The comma key, for the chosen track: `comma-key`
- Alt and click on any layers button, for all tracks at once: `alt-click-all`

## Rules

- [observed] When a song is opened, every track is shown. `button`
- [observed] The notes of another track are drawn gray while its layers button is on, and disappear when it is off. Turning off the button of the chosen track leaves its notes blue. `gray-notes`
- [observed] The notes of another track that has a color of its own are a grayed shade of that color. `colored-track-is-tinted`
- [observed] With Alt, all tracks are turned off if half of them or fewer are off. If more than half are off, all are turned on. Which button is clicked does not matter. `alt-click-all`
- [observed] Gray notes cannot be edited. Clicking on one with the pencil draws a new note in the chosen track, and Select All takes only the notes of the chosen track. `ghost-notes-cannot-be-edited`
- [observed] Needs a decision: turning a track on or off adds an undo step that changes nothing visible. The first Undo after it seems to do nothing and does not turn the track back. The second takes back the edit before. `toggle-takes-an-undo-step`
- [observed] Needs a decision: turning a track on or off after an Undo throws away what could be redone. `toggle-drops-redo`

## Pitfalls

- The gray notes are only a picture. A log checks them by the color at their place, not as notes.
- The button of the chosen track can be turned off too. Its notes stay visible while it is chosen. `gray-notes`
