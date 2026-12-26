# Instrument Browser Feature

## Purpose

Choose a track's instrument.

## Entry Point

`InstrumentBrowser` is the dialog. It lists instrument categories, instruments and their bank MSB and bank LSB variations from the loaded SoundFont, previews the selected one, and applies the choice to the track. The `useInstrumentBrowser` hook supplies its state and actions.

## Responsibilities

- Browse instruments by category and preview them.
- Change a track's instrument, or insert an instrument change at the current position.
- Switch a track to or from a rhythm track.

## Design Notes

- The tabs choose between the loaded SoundFont and the sf1 registry (see `features/sf1`). An sf1 instrument is a part of the draft patch (`patch.sf1`), and its program number is only for players without sf1. Picking something from the loaded SoundFont removes it.
- Instrument changes are track edits, so they are part of undo and redo.
- The dialog content mounts only while open. `useInstrumentBrowser` reads the track on mount, so no effect is needed to sync state. The only effect sends the track's patch back on close after a preview.
- Names belong to the preset the synth picks from the loaded SoundFont. `soundfont/presetNames` has localized names for some SoundFonts, and other SoundFonts show the names stored in the file. General MIDI names are shown until a SoundFont is loaded and for instruments it lacks.
- The 128 General MIDI instruments and the GS drum kits can always be picked, since a song may play on another SoundFont or MIDI device. Bank variations come from the SoundFont. An instrument the SoundFont lacks has a warning icon whose tooltip names the preset that plays instead.
- Categories and emojis still follow the General MIDI category of the program number, so a bank variation in another family keeps its program's emoji.
- Which presets the SoundFont has (`melodicPatches`, `drumPatches` and `hasPreset`) and which preset a patch plays (`selectPreset`) live in the player's `SoundFont`.
- The bank lists are an advanced feature. They are hidden until the button above the instrument list shows them, and `useShowBank` keeps that choice in local storage. They show the names stored in the SoundFont, not localized ones. The bank LSB list also needs more than one bank to choose from.
- The instrument list names each program's default bank, and picking an instrument goes back to that bank. The bank of the track stays as it is until something is picked, also while the bank lists are hidden.
- The bank is stored as bank select events (CC#0 and CC#32) at the tick of the program change. They are only added when the bank is not 0 or the track already uses bank select. Bank select latches until the next program change, so an edit also writes the bank the next program change plays onto its tick when it has none, which keeps the program changes after it as they were. The piano roll's instrument mark moves and deletes them together with the program change. The event list edits them as separate raw events.
- A bank select stored after the program change on its tick is played and exported just before it (`sortForOutput` in core), so both are edited in place. The notes stored before the program change on its tick are sent after it, so they play with the chosen instrument. A drag does not land a mark on a tick that has another program change. During a drag only the ticks change, and the banks are settled once on mouse up, like removing the program change at the start and writing its patch at the end.
- Previews send bank select and program change to the synth. When the browser closes after a preview, the track's own patch at the playhead is sent back once, since a previewed bank would otherwise stay latched.
- Only the patch (program and bank) is a draft until OK. Switching to or from a rhythm track is applied to the track immediately.
