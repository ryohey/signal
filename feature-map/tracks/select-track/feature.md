# Choose the track to edit

## What it does

Picks the one track that the piano roll works on. Its name is shown in the toolbar and it is highlighted in the track list. Drawing and deleting notes affect only this track.

## Ways in

- Click a track in the track list: `click-track`
- Press S for the next track or W for the previous one: `keys-next-and-previous`
- Double click a track name in the arrange view, which also opens the piano roll: `arrange-double-click`
- Right click a track in the track list, which also opens its menu: `right-click`
- On a phone, tap the name of the track at the top and then a track in the list: `phone`

## Rules

- [observed] When a song is opened, its first track is chosen. `keys-next-and-previous`
- [observed] W on the first track and S on the last track stay there. The track that holds the tempo cannot be chosen with them. `keys-next-and-previous`
- [observed] Editing affects the chosen track only. `edits-go-to-chosen-track`
- [observed] The solo, mute and ghost buttons of another track do not choose it. `buttons-do-not-choose`
- [observed] Notes that were selected are no longer selected after switching to another track and back. `switching-drops-selection`
- [observed] Clicking the instrument icon or the channel label of a track also chooses it.
- [observed] A single click on a track name in the arrange view does not change the track of the piano roll.

## Pitfalls

- Delete and Select All do not act on notes until the piano roll itself has been clicked. Clicking a track in the list is not enough. W and S work without that.
