# @signal-app/sf1

## Purpose

Client for [sf1](https://soundfont.one), a registry that has one SoundFont file per instrument.

## Representative Classes and APIs

- `SF1Client`
  - `getSoundFonts()` lists the SoundFonts, with the number of requests in the last month as their popularity.
  - `getInstruments(packageVersion)` lists the instruments of a SoundFont.
  - `getInstrumentFile(sha256)` downloads an instrument by its hash. It throws an `SF1NotFoundError` when the registry does not have it, and other errors when it can't be loaded.
- `parseMidiText` / `formatMidiText`
  - The text event with which a MIDI file says which instrument a channel plays.
- `getInstrumentName` / `getFullInstrumentName`
  - What to call the instrument of a reference, also when it can't be loaded.
- `sortSoundFonts`, `searchSoundFonts`, `searchInstruments`, `instrumentsForTrack`
  - Pure functions to show the list.
- `sf1Mirrors`
  - The public addresses. `SF1Client.mirrors` can be changed to others that serve npm packages.

## Boundary Rules

- No audio and no app state. `@signal-app/player` plays the files.
- Every downloaded file is compared with its hash. A song only chooses a hash, never an address.

## Architecture Notes

- The registry is a set of static files in the npm packages `@sf1/index` and `@sf1/soundfonts`. jsDelivr and unpkg serve the same files, so the second is used when the first fails.
- `reference.ts` and `reference-vectors.json` are copies from the [registry](https://github.com/sf1-registry/soundfonts), which has the specification. Do not change them here.
- The popularity comes from the statistics of jsDelivr, as on the website. The list works without it.
