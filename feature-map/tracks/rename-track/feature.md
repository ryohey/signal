# Rename a track

## What it does

Gives a track another name. Its notes and channel stay as they are.

## Ways in

- Right click a track in the track list, choose Property, type a name and press OK: `menu`
- Click the channel label of a track, type a name and press OK: `channel-label`
- Double click the name in the toolbar, type a name and press Enter: `toolbar-enter`

## Rules

- [observed] The new name is shown in the toolbar. `menu`
- [observed] Cancel leaves the name as it was. `channel-label`
- [observed] In the toolbar, clicking elsewhere or pressing Escape throws away what was typed. `toolbar-discard`
- [observed] A track with an empty name is shown as Track with its channel number. `empty-name`
- [observed] One undo takes back a rename, and one redo repeats it. `undo-and-redo`
- [observed] Needs a decision: right after OK in the dialog, or Enter in the toolbar, the undo shortcut does nothing until something else is clicked. `undo-key-after-dialog`, `toolbar-enter`
- [observed] Needs a decision: OK without any change still counts as an undo step, so the next undo appears to do nothing. `unchanged-ok`

## Pitfalls

- Leaving the name field in the toolbar without pressing Enter loses what was typed.
