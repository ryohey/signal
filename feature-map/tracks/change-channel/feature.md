# Change the MIDI channel of a track

## What it does

Chooses the MIDI channel, 1 to 16, that a track plays on.

## Ways in

- Right click a track in the track list, choose Property, pick a channel and press OK: `menu`
- Click the channel label of a track, pick a channel and press OK: `channel-label`

## Rules

- [observed] The channel label shows the new channel, and the notes stay as they are. `menu`
- [observed] Cancel leaves the channel as it was. A channel that another track uses can be chosen. `channel-label`
- [observed] Channel 10 is marked as the rhythm track. A track moved there shows a drum kit as its instrument. `rhythm`
- [observed] Playback sends the notes of the track on the new channel. `playback`
- [observed] One undo takes back a channel change, and one redo repeats it. `undo-and-redo`

## Pitfalls

- The dialog is the same as for renaming a track.
