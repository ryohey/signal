# Save, rename and copy a song in the cloud

## What it does

While signed in, the File menu stores the song in the account of the user instead of in a file. Save updates the stored song, Save As stores a copy under a new name, and Rename changes the name.

## Ways in

- Choose Save in the File menu: `menu-save`
- Choose Save As in the File menu: `save-as`
- Choose Rename in the File menu: `rename`
- Press Ctrl or ⌘ and S, or Alt and S (Save): `shortcuts`
- Press Ctrl or ⌘, Shift, and S, or Alt, Shift, and S (Save As): `shortcuts`

## Rules

- [observed] A song that is not in the cloud yet can be saved from the menu, also without changes, for example one that a link opened as a new song. A stored song can be saved after a change. `menu-save`
- [observed] Save As and Rename can only be chosen once the song is stored in the cloud. `menu-save`
- [observed] The first Save stores the song under its name, here the name of the file it was opened from, and says that the song was created. Later saves update the same song. `menu-save`
- [observed] Undo does not forget the stored song: saving after an undo still updates it. `save-after-undo`
- [observed] The shortcut for Save also stores a song that has no changes and is not in the cloud yet. `shortcuts`
- [observed] The shortcut for Save As also works while Save As cannot be chosen in the menu. `shortcuts`
- [observed] Save As asks for a name, starting from the current one. The new name gets a copy with the changes, the old song stays as it was, and later saves go to the copy. `save-as`
- [observed] Rename asks for a name in an empty field. It renames the stored song and saves the unsaved changes with it. `rename`
- [observed] Cancel in the dialog of Save As or Rename changes nothing. `cancel-name`
- [observed] When a song without a name is saved, Cancel in the dialog that asks for the name stops the saving. The song stays unsaved. `cancel-first-name`
- [observed] When another device or an AI app changed the open song, a message says "This song was updated" and offers to reload it. Its own saves show no message.
- [observed] Save then does not replace the other change without asking. A dialog offers to overwrite it, to reload the song, or to cancel.

## Pitfalls

- A check of the song does not save it while somebody is signed in.
- Publish in the same menu belongs to another feature.
