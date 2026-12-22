# Change the volume and pan of a track

## What it does

Sets the volume and the left-right position (pan) of the track being edited, with two sliders in the toolbar of the piano roll.

## Ways in

- Click a place on the volume slider: `volume-slider`
- Click a place on the pan slider: `pan-slider`
- Click a slider's handle and press the arrow keys: `arrow-keys`
- Drag a slider [unrecorded: no step drags a slider]
- Double-click the handle of the pan slider to return it to the center: `pan-double-click`

## Rules

- [observed] A click on the slider sets the value at that place. One undo takes it back and one redo repeats it. `volume-slider`
- [observed] Pan goes from 0 to 127 with 64 in the center, and is set the same way. `pan-slider`
- [observed] A double click on the pan slider's handle sets 64, and one undo brings back the value from before. `pan-double-click`
- [observed] An arrow key moves the value by 1, and each press is one undo step. `arrow-keys`
- [observed] When the track has no volume yet, the value is written at the start of the song, even if the playback position is later. `first-value-at-start`
- [observed] When the song has volume changes, the slider shows the one in effect at the playback position, and setting it changes that one instead of adding another. `change-in-effect`
- [observed] Only the track being edited changes, and the sliders follow the selected track. Without a value they show volume 100. `only-edited-track`
- [observed] With a MIDI output enabled, the new value is sent to it at once. `sent-to-output`
- [observed] Needs a decision: after two clicks on the volume slider, getting back takes three undos, and the second one changes nothing. The same happens after a double click on the pan handle: more undos change nothing before the earlier value is taken back. `undo-two-changes`, `pan-double-click`

## Pitfalls

- Clicking on the handle itself does not change the value, so a value close to the current one may not take.
