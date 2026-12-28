# SoundFont Feature

## Purpose

Choose and manage SoundFonts for playback.

## Entry Point

`SoundFontSettingView` is the settings screen. It lists available SoundFonts in `SoundFontList`, adds new ones from files, and on desktop shows the folders to scan.

## Responsibilities

- List built-in, downloaded, and user SoundFonts. Select one.
- Add and remove SoundFonts.
- On desktop, scan folders for SoundFont files.
- Load the selected SoundFont into the synthesizer. The built-in one is downloaded from the first of several servers that works (`electron/assets/soundfonts/README.md`).

## Design Notes

- Available sources differ between web and desktop.
- The selection persists across sessions.
- `presetNames` holds localized preset names, one JSON file per SoundFont. A file applies to a SoundFont with the same `soundFontName`, which is the name stored inside the SoundFont (INAM), so it also works for a copy the user adds. To support another SoundFont, add a file and list it in `presetNames/index.ts`. Presets without an entry show the name in the SoundFont.
