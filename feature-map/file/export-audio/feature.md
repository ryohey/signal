# Export the song as WAV or MP3

## What it does

Turns the song into an audio file, played with the SoundFont in use, and downloads it.

## Ways in

- File menu, Export, WAV: `wav`
- File menu, Export, MP3: `mp3`
- Export WAV and Export MP3 in the menu bar of the desktop app [unrecorded: left to the desktop features]

## Rules

- [observed] WAV downloads a file named song.wav with two channels at 44100 Hz. `wav`
- [observed] MP3 downloads a file named song.mp3. `mp3`
- [observed] A new song with nothing in it is not exported. A dialog titled Export says Song is too short. One short note at the very start is enough to export. `too-short`
- [observed] While exporting, a dialog titled Exporting audio... is shown. Cancel closes it and nothing is downloaded. `cancel`
- [observed] The volume of a track changes how loud the export is. `mute-and-volume`
- [observed] Needs a decision: muting tracks does not change the export. With every track muted it is as loud as with none muted. `mute-and-volume`
- [observed] Master Volume in the advanced synthesizer settings changes the level of a WAV export but not of an MP3 export. `master-volume`
- [observed] Changes that are not saved are in the export. Exporting does not save the song: closing the window afterwards still asks first. `unsaved`

## Pitfalls

- The export is only possible in a replay when the song is opened with the SoundFont.
- Another sample rate only takes effect after a reload that the app starts itself, which a replay cannot follow.
- A replay cannot make an export fail. When it fails, for example because memory runs out, the progress dialog closes and a dialog titled Export says the song couldn't be exported. The tests of `useExport` cover this.
