# Export Feature

## Purpose

Export a song as audio.

## Entry Point

`ExportProgressDialog` shows export progress with a cancel button. The `useExportSong` hook starts the export, and `useExport` holds the dialog state.

## Responsibilities

- Render the song with the current SoundFont and encode it to an audio file.
- Show progress. Allow cancel.
- Warn when the song is too short, and when the export fails, for example because memory runs out.

## Design Notes

- Rendering runs offline, apart from realtime playback, and can be cancelled at any time.
