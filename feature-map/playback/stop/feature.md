# Stop

## What it does

Stops playback and goes back to the start of the song.

## Ways in

- Click the stop button in the transport bar: `stop-button`
- Press the Enter key: `enter-key`

## Rules

- [observed] Stop ends playback and moves the position to the start of the song. `stop-button`, `enter-key`
- [observed] Stop also moves the position to the start while paused. `stop-while-paused`
- [observed] Stop scrolls the piano roll back to the start, also when nothing was playing. `view-returns-to-start`
- [observed] A note that is sounding on a MIDI output when stop is pressed is cut off. `sounding-note`

## Pitfalls

- To keep the position, pause with the play button instead.
