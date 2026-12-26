# Ruler Feature

## Purpose

The timeline ruler shown above the piano roll, arrange view, and tempo graph.

## Entry Point

`Ruler` is the ruler component. It provides the ruler editor and draws beats, time signatures, and the loop range on `CanvasPianoRuler`. Clicking seeks the playback position. Its context menu adds time signatures, and double-clicking a time signature opens `TimeSignatureDialog` to edit it. Dragging a time signature moves it to another measure.

## Responsibilities

- Draw beats, measure numbers, time signatures, and the loop range.
- Seek playback by clicking. Set the loop start and end with modifier clicks.
- Add, edit, and move time signatures.
- Mark measures that a time signature cuts short, and complete or delete them.

## Design Notes

- The ruler follows the scroll and zoom of the timeline feature that hosts it, so every timeline shares one ruler implementation.
- Time signature edits use the ruler editor package. The feature holds only UI state, such as the selected time signature.
- A press on a time signature that can be moved does not reach the `onPointerDown` of the host, so the arrange view does not select a range during the drag.
- Time signature and loop changes are song edits and are part of undo and redo.
