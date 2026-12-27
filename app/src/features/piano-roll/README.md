# Piano Roll Feature

## Purpose

The main note editing surface.

## Entry Point

`PianoRollEditor` is the feature's root component. It lays out the track list, the `PianoRoll` canvas, the event list, and the toolbar in split panes, and mounts the piano roll dialogs and edit menu.

## Responsibilities

- Draw the note grid, notes, and keyboard.
- Create, select, move, resize, and delete notes.
- Show other tracks' notes as ghost notes.
- Quantize, humanize, transpose, copy, and paste notes. Preview notes while editing.
- Coordinate nearby panes, such as the control pane and event list.

## Design Notes

- Note editing uses the piano roll editor package. The feature holds only UI state, such as selected track, selection, and tool.
- Selection state is part of undo and redo.
- On a phone, the pencil and the resize tool have gestures of their own (`useDrawNoteGesture`, `useExtendNoteGesture`), because an edge of a note is too small for a finger.
- Drawing is GPU-accelerated to stay smooth with many notes.
