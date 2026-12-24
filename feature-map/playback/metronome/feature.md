# Turn the metronome on and off

## What it does

Switches the metronome, a click that sounds along during playback, on or off. The click itself is made by the sound of the app, which replays cannot check.

## Ways in

- Click the metronome button in the transport bar: `button`

## Rules

- [observed] The metronome is off when the app starts. Each click on the button switches it. `button`
- [observed] With the metronome on, only the notes of the song are sent to a MIDI output, and the song is not changed. `not-sent-to-midi`
- [observed] It stays on through playing and stopping, changing screens and starting a new song. Reloading the page turns it off. `stays-on`

## Pitfalls

- The button only switches the click. It does not start playback.
