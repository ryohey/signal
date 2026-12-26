# Cut, copy and paste a selection

## What it does

Copies what is in a selected range of the arrange view, notes and changes such as volume, and puts it at another time or on other tracks. Cutting also removes the original.

## Ways in

- Select a range, then press Mod+C and Mod+V: `keys-paste-at-position`
- Press Mod+X and Mod+V: `cut-and-paste-to-other-tracks`
- Right-click in the track rows and choose Cut, Copy or Paste: `context-menu`
- Choose Cut, Copy or Paste in the Edit menu at the top: `edit-menu`

## Rules

- [observed] Paste puts the content at the playback position, which a click on the ruler moves. Notes already there stay, so pasting twice stacks the same notes. `keys-paste-at-position`
- [observed] With a selection, paste starts at the top track of the selection and keeps the distances between the copied tracks. `cut-and-paste-to-other-tracks`
- [observed] Paste from the menu goes where the keys would paste, not where the right click was. `context-menu`
- [observed] Without a selection, paste goes to the track that was clicked last. `paste-without-selection`
- [observed] Content that would land below the last track is left out. No track is added. `paste-past-last-track`
- [observed] With nothing selected, the Edit menu offers only Paste and Select All, besides Undo and Redo. `edit-menu`
- [observed] Cut and paste are one undo step each. `cut-and-paste-to-other-tracks`
- [observed] Copying a range that includes the start of the song also copies the instrument setting, but not the name or the color of the track. `first-measure-paste`

## Pitfalls

- Selecting a range moves the playback position to the start of the range, so pasting right away puts a second copy on top of the first.
