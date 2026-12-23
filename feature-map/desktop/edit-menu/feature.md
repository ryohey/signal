# Edit from the menu bar

## What it does

The Edit menu of the desktop app undoes and redoes, works on the clipboard, and changes selected notes. Settings and Help are in the menu bar too. What an item does depends on the screen and on what is selected.

## Ways in

- Choose Undo or Redo: `undo-redo`
- Choose Cut, Copy, or Paste: `cut-copy-paste` (notes), `arrange-clipboard`, `control-pane`, `tempo-screen`
- Choose Duplicate or Delete: `duplicate-and-delete`
- Choose Select All: `cut-copy-paste`
- Choose Select Next Note or Select Previous Note: `select-next-previous`
- Choose Octave Up or Octave Down: `octave`
- Choose Transpose: `transpose`
- Choose Quantize: `quantize`
- Choose Velocity: `velocity`
- Choose Settings or Help: `settings-and-help`
- Choose Support in the Help menu: `menu-bar`
- Press the keys that the desktop app shows next to these items: `keys`, `typing-in-fields`

## Rules

- [observed] Undo and Redo work in the piano roll, the arrange view, and the tempo screen, also for a change made on another screen. `undo-redo`
- [observed] In the piano roll, Copy and Paste put the copied notes at the playback position, and Cut removes the selected notes. `cut-copy-paste`
- [observed] Duplicate repeats the selected notes and selects the copies. Delete removes the selected notes, and does nothing when none is selected. `duplicate-and-delete`
- [observed] With one note selected, Select Next Note and Select Previous Note move the selection to the neighbor. `select-next-previous`
- [observed] Octave Up and Octave Down move the selected notes by twelve semitones. `octave`
- [observed] Transpose opens the dialog Transpose for the selected notes. `transpose`
- [observed] Quantize snaps the starts of the selected notes to the grid and keeps their lengths. With nothing selected it changes nothing. `quantize`
- [observed] Velocity opens the dialog Velocity, which sets the velocity of the selected notes. `velocity`
- [observed] Settings and Help open their dialogs on every screen. `settings-and-help`
- [observed] In the arrange view, Cut, Copy, and Paste work on the selected range, and Undo takes back a cut. `arrange-clipboard`
- [observed] Needs a decision: in the arrange view, Duplicate, Delete, Octave Up, Quantize, Transpose, Velocity, and Select All followed by Delete do nothing to the selected range. `arrange-other-items`
- [observed] Needs a decision: notes selected in the piano roll stay selected on the arrange view. Delete and Octave Up do nothing there, and Delete removes them after going back. `hidden-piano-roll-selection`
- [observed] In the control pane, Cut, Copy, and Paste work on the selected controller events. `control-pane`
- [observed] Needs a decision: with controller events selected, Delete and Duplicate do nothing to them. `control-pane`
- [observed] Needs a decision: in the control pane, Select All selects the notes of the piano roll, so Delete then removes all notes and keeps the controller events. `control-pane`
- [observed] On the tempo screen, Cut, Copy, and Paste work on the selected tempo points. `tempo-screen`
- [observed] Needs a decision: on the tempo screen, Delete, Duplicate, and Select All do nothing to the tempo points. `tempo-screen`
- [observed] The menu bar has the same items on macOS and Windows, except that macOS also has Settings in the menu of the app and Close Window instead of Exit. Support opens the support page in the browser. `menu-bar`
- [observed] The keys of Undo, Redo, Select All, Copy, Paste, Duplicate, Delete, and Transpose do the same as the items. `keys`
- [observed] Needs a decision: typing q or t into a field, such as the name of a track, also chooses Quantize or Transpose. Q changes the selected notes behind the dialog without a sign, and T opens another dialog on top. `typing-in-fields`

## Pitfalls

- Dragging in the arrange view from inside a selection moves it. Click elsewhere before selecting again.
- Transpose also opens its dialog while working in the control pane, because it belongs to the screen of the piano roll.
