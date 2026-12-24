# Hear a pitch with the piano keys

## What it does

The piano keys on the left of the piano roll sound a pitch, so that you can hear it without writing a note. The song does not change.

## Ways in

- Press a piano key with the mouse: `press`
- Drag along the piano keys: `drag`
- On a touch screen, press the keys or drag along them with one finger: `finger`

## Rules

- [observed] Pressing a key plays its pitch until the mouse button is let go. `press`
- [observed] Right-clicking a key plays nothing. `press`
- [observed] Dragging plays each key the mouse reaches, ending the one before. `drag`
- [observed] The note is played on the channel of the track being edited, even when that track is muted. `edited-track`

## Pitfalls

- A black key is short. Further to the right only the white keys are under the mouse, so a drag there skips the black keys.
- A replay has no SoundFont, so the logs listen on a MIDI output.
