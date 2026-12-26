# Control Pane Feature

## Purpose

The pane below the piano roll. Edits note velocity, lyrics, and continuous values, such as pitch bend and controllers.

## Entry Point

`ControlPane` is the feature's root component. It shows the velocity lane, the lyrics lane, or a value lane for the selected mode, and provides the matching editor to it.

## Responsibilities

- Switch between the lanes.
- Draw and edit values with pencil, curve, and selection tools.
- Copy, paste, and delete selected points.
- Show and edit the lyrics of notes.

## Design Notes

- Value lanes use the control editor package. The velocity and lyrics lanes use their own editor packages. None uses the piano roll's editor.
- Chosen lanes persist across sessions. A lane that is new in the app has to be added to stored lists, see `restoreControlModes`.
- Lyrics are drawn as DOM elements, because they wrap and are edited in place.
- Selection state is part of undo and redo.
