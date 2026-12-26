# sf1 Feature

## Purpose

Find instruments in the [sf1 registry](https://soundfont.one) and tell when a song uses one that can't be loaded.

## Entry Point

- `SF1Browser` lists the SoundFonts of the registry and their instruments. The instrument browser shows it in a tab.
- `SF1LoadFailureToast` shows an error when instruments of the song can't be loaded. It is mounted once, in the root view.

## Responsibilities

- List SoundFonts by popularity, date or name, and search them and their instruments.
- Play a few notes of an instrument before it is chosen.
- Create the reference that is stored in the song, and pick a similar General MIDI program for players without sf1.

## Design Notes

- `SF1InstrumentLoader` in `services` loads the instruments of a song. It starts when a song is opened and when an instrument is added. This feature only shows its failures.
- An instrument that fails to load is not tried again until a song is opened. The reference stays in the song, and the program change next to it plays.
- A preview has a synth of its own (`InstrumentPreviewer` in the player), so the song keeps its instruments until OK. It stops when the browser closes.
- `getFallbackProgram` uses the program number of SoundFonts with most of General MIDI, and guesses from the name otherwise, since SoundFonts with one instrument often have it at program 0. Without a guess, the track keeps its program.
- An instrument that is alone in its SoundFont is shown with the name of the SoundFont, as many of them are just called "Instrument".
