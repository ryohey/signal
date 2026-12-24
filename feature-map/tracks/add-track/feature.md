# Add a track

## What it does

Adds a new, unnamed track without notes to the end of the track list. The arrange view can also add tracks, which belongs to `arrange/manage-tracks`.

## Ways in

- Click Add Track below the tracks in the track list: `button`
- Right click a track in the track list and choose Add Track: `menu`

## Rules

- [observed] The new track has no name and is shown as Track with its channel number. It starts with its setup events, such as instrument, volume and pan. `button`
- [observed] The track that was chosen stays chosen. `button`
- [observed] The new track goes to the end, also when the menu of another track is used. `menu`
- [observed] One undo removes the added track and one redo adds it again. `undo-and-redo`
- [observed] The channel of the new track follows from the number of tracks, not from which channels are free. The tenth track therefore gets channel 10, the rhythm channel, and tracks past the sixteenth all get channel 16. `many`
- [observed] Needs a decision: after a track was deleted, the new track can get a channel that another track already uses. `channel-after-delete`

## Pitfalls

- The new track is not chosen. Click it before drawing notes on it.
- A new track has no name, so it is listed as Track and a number.
