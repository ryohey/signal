# Undo and redo

## What it does

Takes back the latest change to the song, one step at a time, and repeats a step that was taken back. There is one history for the whole song, shared by all tracks and screens.

## Ways in

- Press Mod+Z to undo and Mod+Shift+Z or Mod+Y to redo: `keys`
- Choose Undo or Redo in the Edit menu: `edit-menu`
- The Undo and Redo of the desktop app menu [unrecorded: replays run in a browser]

## Rules

- [observed] Undo takes back one step, latest first, and redo repeats them in the order they were made. Undo with nothing left does nothing. `keys`
- [observed] Changes to different tracks and to the tempo are undone in the order they were made. Undo does not switch the screen. `across-tracks`
- [observed] Undo also brings back the track that was chosen when the change was made. `across-tracks`
- [observed] After a new change, the steps that were taken back cannot be redone. Clicking a note to select it keeps them. `new-edit-drops-redo`
- [observed] A new song starts with no history. `new-song`
- [observed] Opening a file starts with no history. `open-song`
- [observed] Needs a decision: clicking a tempo point to select it, without moving it, counts as a step. It drops what could be redone, and one undo after it seems to do nothing. `click-tempo-point`

## Pitfalls

- Not every change is a step of its own. A change that is not is taken back together with the step before it. See the features for removing a time signature and for changing the tempo in the transport bar.
- The keys do nothing while nothing in the app has the keyboard, such as right after the time signature dialog closes.
