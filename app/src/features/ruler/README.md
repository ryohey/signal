# Ruler Feature

## Purpose

The timeline ruler shown above the piano roll, arrange view, and tempo graph.

## Entry Point

`Ruler` is the ruler component. It provides the ruler editor and draws beats, time signatures, and the loop range on `CanvasPianoRuler`. Clicking seeks the playback position. Its context menu adds time signatures, and double-clicking a time signature opens `TimeSignatureDialog` to edit it. Dragging a time signature moves it to another measure. Dragging anywhere else selects a range of time, which the context menu can delete.

## Responsibilities

- Draw beats, measure numbers, time signatures, and the loop range.
- Seek playback by clicking. Set the loop start and end with modifier clicks.
- Add, edit, and move time signatures.
- Mark measures that a time signature cuts short, and complete or delete them.
- Insert time at the pointer, and select and delete a range of time, in every track.

## Design Notes

- The ruler follows the scroll and zoom of the timeline feature that hosts it, so every timeline shares one ruler implementation.
- Time signature edits use the ruler editor package. The feature holds only UI state, such as the selected time signature.
- A press on a time signature that can be moved does not reach the `onPointerDown` of the host, so the arrange view does not select a range during the drag.
- The selected range is UI state of the ruler. In the arrange view, the same drag also selects the notes below through the `onPointerDown` of the host.
- Time, time signature and loop changes are song edits and are part of undo and redo.
