# @signal-app/ruler-editor

## Purpose

Editor facade for the timeline ruler. Edits a song's time signatures.

## Entry Point

`createRulerEditor(song, conductorTrack)` returns a `RulerEditor`. `getTimeSignatures` returns `TimeSignatureItem`s (`id`, `tick`, `numerator`, `denominator`) and keeps the same array until they change. `addTimeSignature` snaps to the start of the measure and skips a measure that already has one. `moveTimeSignature` moves one to the closest start of a measure that is still free, and leaves the one at the start of the song where it is. `observeTimeSignatures` subscribes to changes.

A time signature can start before the measure in front of it is complete. `getIncompleteMeasureAt` finds such a measure, `completeMeasureAt` adds the missing time to its end, and `deleteIncompleteMeasureAt` cuts it out. Both change every track of the song.

`insertTime` adds a number of measures or beats at a tick, `insertTimeRange` adds the length of a range at its start, and `deleteTime` cuts out a range with every event in it, also settings such as the tempo. A range at the start of the song keeps the settings in effect. Notes that start earlier keep their length. This differs from `deleteIncompleteMeasureAt`, which keeps settings in effect and shortens notes that reach into the measure.

## Responsibilities

- Read and observe time signatures.
- Add, update, move, and remove time signatures.
- Complete or delete measures that a time signature cuts short.
- Insert and delete time in every track.
- Find the start tick of the measure that contains a tick.

## Design Notes

- Time signatures live on the conductor track, but measure boundaries depend on song-wide values (timebase and measures). The editor takes both. Create a new editor when the conductor track changes.
- Callers see only plain methods. The song and tracks stay hidden.
