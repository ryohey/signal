# Vertical View Feature

## Purpose

Shows the notes falling on a piano keyboard, for playing along. It is read-only.

## Entry Point

`VerticalView` is the feature's root component. It renders the toolbar and the `VerticalCanvas`.

## Responsibilities

- Draw the notes of all tracks, or of one, on their way to the keyboard. Light up the keys at the playback position.
- Move the playback position by dragging the notes or turning the wheel. Playback pauses during a drag and goes on after it.

## Design Notes

- It shares no code or state with the piano roll. It reads the song and the player, and never changes the song.
- The canvas is 2D and redrawn as a whole. During playback that happens in every frame, without rendering React components.
- Rhythm tracks are left out, because their keys are drums.
- Muted tracks stay visible, so that a part can be muted and played by hand.
- The keyboard always fills the width. It has the 88 keys of a piano, and more if the song needs them.
