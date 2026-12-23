# Solo and mute tracks

## What it does

Chooses which tracks are heard. Mute silences a track. Solo silences every track that is not soloed. The song itself does not change.

## Ways in

- The speaker button of a track mutes and unmutes it: `mute-button`
- The headphone button of a track solos it and ends the solo: `solo-button`
- M mutes and N solos the chosen track: `keys`

## Rules

- [observed] A muted track sends no notes during playback. `mute-button`
- [observed] Several tracks can be soloed at once, and only they are heard. `solo-button`
- [observed] While any track is soloed, the mute buttons show every other track as muted, and clicking a mute button or pressing M changes nothing. `solo-button`
- [observed] A muted track that is soloed is heard. When all solos end, it is muted again. `solo-button`
- [observed] Muting a track during playback cuts off its sound at once. `during-playback`
- [observed] Soloing a track during playback ends the notes of the other tracks at once, also those that were just about to start. `notes-end-after-solo`
- [observed] Muting and soloing are not undo steps. Undo takes back the edit before them and leaves them as they are. `not-undoable`
- [observed] Opening another song ends all mutes and solos. `opening-a-song-clears`

## Pitfalls

- A mute button that looks on may only mean that another track is soloed.
