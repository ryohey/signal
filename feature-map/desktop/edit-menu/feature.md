# Edit from the menu bar

## What it does

The Edit menu of the desktop app undoes and redoes, works on the clipboard, and changes selected notes. Settings and Help are in the menu bar too. What an item does depends on the screen and on what is selected.

## Ways in

- Choose Undo or Redo: `undo-redo`
- Choose Cut, Copy, or Paste: `cut-copy-paste` (notes), `arrange-clipboard`, `control-pane`, `tempo-screen`
- Choose Duplicate or Delete: `duplicate-and-delete`, `arrange-other-items`, `control-pane`, `tempo-screen`
- Choose Select All: `cut-copy-paste`, `arrange-other-items`, `control-pane`, `tempo-screen`
- Choose Select Next Note or Select Previous Note: `select-next-previous`
- Choose Octave Up or Octave Down: `octave`
- Choose Transpose: `transpose`
- Choose Quantize: `quantize`, `arrange-quantize`
- Choose Humanize: `humanize`
- Choose Velocity: `velocity`
- Choose Settings or Help: `settings-and-help`
- Choose Support in the Help menu: `menu-bar`
- Choose another language in the Settings dialog: `language`
- Press the keys that the desktop app shows next to these items: `keys`, `typing-in-fields`

## Rules

- [observed] Undo and Redo work in the piano roll, the arrange view, and the tempo screen, also for a change made on another screen. `undo-redo`
- [observed] In the piano roll, Copy and Paste put the copied notes at the playback position, and Cut removes the selected notes. `cut-copy-paste`
- [observed] Duplicate repeats the selected notes and selects the copies. Delete removes the selected notes, and does nothing when none is selected. `duplicate-and-delete`
- [observed] With one note selected, Select Next Note and Select Previous Note move the selection to the neighbor. `select-next-previous`
- [observed] Octave Up and Octave Down move the selected notes by twelve semitones. `octave`
- [observed] Transpose opens the dialog Transpose for the selected notes. `transpose`
- [observed] Quantize snaps the starts of the selected notes to the grid and keeps their lengths. With nothing selected it changes nothing. `quantize`
- [observed] Humanize opens the dialog Humanize, for the selected notes in the piano roll and for the selected range in the arrange view. `humanize`
- [observed] Velocity opens the dialog Velocity, which sets the velocity of the selected notes. `velocity`
- [observed] Settings and Help open their dialogs on every screen. `settings-and-help`
- [observed] In the arrange view, Cut, Copy, and Paste work on the selected range, and Undo takes back a cut. `arrange-clipboard`
- [observed] In the arrange view, Duplicate, Delete, Octave Up, Octave Down, Transpose, and Velocity work on the selected range. Select All selects the whole song in every track. `arrange-other-items`
- [observed] In the arrange view, Quantize snaps the starts of the notes in the range to the grid chosen in the toolbar there, by default whole measures. With nothing selected it changes nothing. `arrange-quantize`
- [observed] Leaving the piano roll drops the selection there, so Delete does nothing after coming back. `hidden-piano-roll-selection`
- [observed] While working in the control pane, Cut, Copy, Paste, Delete, and Duplicate work on the selected controller events, and Select All selects all events of the shown controller. `control-pane`
- [observed] Delete in the control pane keeps notes that are selected in the piano roll. `control-pane-and-notes`
- [observed] On the tempo screen, Cut, Copy, Paste, Delete, and Duplicate work on the selected tempo points, and Select All selects all of them. `tempo-screen`
- [observed] The menu bar has the same items on macOS and Windows, except that macOS also has Settings in the menu of the app and Close Window instead of Exit. Support opens the support page in the browser. `menu-bar`
- [observed] The menu bar is in the language of the app. It changes as soon as another language is chosen in the Settings dialog, and stays after a restart. `language`
- [observed] The keys of Undo, Redo, Select All, Copy, Paste, Duplicate, Delete, and Transpose do the same as the items. `keys`
- [observed] In a field, such as the name of a track, letters and the keys of Undo, Cut, Copy, Paste, Delete, and Select All work on the text, and never on the notes behind the dialog. `typing-in-fields`

## Pitfalls

- Dragging in the arrange view from inside a selection moves it. Click elsewhere before selecting again.
- Transpose also opens its dialog while working in the control pane, because it belongs to the screen of the piano roll.
