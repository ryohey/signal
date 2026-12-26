# Play and pause

## What it does

Starts playing the song from the current position, and pauses it there. One button does both.

## Ways in

- Click the play button in the transport bar. While playing it pauses: `play-button`
- Press the Space key: `space-key`

## Rules

- [observed] While playing, the play button is on and the position advances. Pausing turns it off and the position stays. `play-button`, `space-key`
- [observed] Playing again continues from the paused position. Notes that started before it are not sent again. `resume-from-pause`
- [observed] A note that is sounding on a MIDI output when playback is paused is cut off. `resume-from-pause`
- [observed] A hold pedal is only down during playback: pausing releases it, moving the position or drawing in the hold pedal graph while stopped does not press it, and playing presses it again. So notes that are heard while editing do not ring on. `hold-pedal`
- [observed] Playback goes on past the last note and stops by itself several bars later (in a short song in 4/4, near the end of bar 9). `past-song-end`
- [observed] Needs a decision: after playback has stopped by itself there, the play button does nothing at that position. `past-song-end`

## Pitfalls

- The button only pauses. It does not go back to the start; that is what stop does.
