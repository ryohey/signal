# @signal-app/lyrics-editor

## Purpose

Editor facade for the control pane's lyrics lane. Scoped to one track.

## Entry Point

`createLyricsEditor(track)` returns a `LyricsEditor`. `getItems` returns `LyricItem`s in the order of the song, `setText` changes the text of one, and `observeItems` subscribes to changes of notes and lyrics.

## Responsibilities

- List the places where a lyric is, or can be entered.
- Add, change, and remove lyrics.

## Design Notes

- There is one item for each tick with notes. For a chord without a lyric, it stands for the highest note.
- Lyrics that belong to no note are items too, so no lyric of a file is hidden.
- Core keeps a lyric with its note when the note is moved, copied, or removed. This package only sets the text.
- Callers see only plain methods. The track stays hidden.
