# sf1 Feature

## Purpose

Find instruments in the [sf1 registry](https://soundfont.one) and tell when a song uses one that can't be loaded.

## Entry Point

- `SF1Browser` lists the SoundFonts of the registry and their instruments. The instrument browser shows it in a tab.
- `SF1SettingsView` is a page of the settings. It chooses the CDN and opens `SF1CacheDialog`, the list of downloaded instruments.
- `SF1LoadFailureToast` shows an error when instruments of the song can't be loaded. It is mounted once, in the root view.

## Responsibilities

- List SoundFonts by popularity, date or name, and search them and their instruments.
- Choose where the files are downloaded from, and delete downloaded ones.
- Play a few notes of an instrument before it is chosen.
- Create the reference that is stored in the song, and pick a similar General MIDI program for players without sf1.

## Design Notes

- `SF1InstrumentLoader` in `services` loads the instruments of a song. It starts when a song is opened and when an instrument is added. This feature only shows its failures.
- The public CDNs have the same files, so the other one is used when the chosen one fails. A custom address is used alone. The popularity and the newest version still come from the API of jsDelivr, which other servers do not have.
- `SF1InstrumentFiles` in `services` reads an instrument from the cache before it downloads it, also for previews. Its hash is checked both ways.
- The web app keeps the cache in IndexedDB. The desktop app keeps files in `sf1-cache` in its data folder, as `<SoundFont>/<instrument> [<sha256>].sf3`, so other apps can open them. The main process (`InstrumentCacheFolder`) decides about the paths, since the names come from songs.
- An instrument that fails to load is not tried again until a song is opened or the CDN changes. The reference stays in the song, and the program change next to it plays.
- A preview has a synth of its own (`InstrumentPreviewer` in the player), so the song keeps its instruments until OK. It stops when the browser closes.
- `getFallbackProgram` uses the program number of SoundFonts with most of General MIDI, and guesses from the name otherwise, since SoundFonts with one instrument often have it at program 0. Without a guess, the track keeps its program.
- An instrument that is alone in its SoundFont is shown with the name of the SoundFont, as many of them are just called "Instrument".
