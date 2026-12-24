# Download the song as a MIDI file

## What it does

Gives the song to the browser as a download, without asking for a file.

## Ways in

- Choose Download MIDI File in the File menu: `menu`
- The File menu when signed in [unrecorded: needs an account and the network]

## Rules

- [observed] The download is called "no name.mid". `menu`
- [observed] Needs a decision: the name is "no name.mid" even when the song was opened from a named file. `menu`
- [observed] After a download the song counts as saved: starting a new song does not ask. `counts-as-saved`
- [observed] Downloading does not give a new or dropped song a file: Save still cannot be chosen. `new-song-stays-without-file`, `dropped-file`
- [observed] A song opened from a file keeps that file, and Save still overwrites it. `keeps-original-file`

## Pitfalls

- Browsers that cannot give the app access to files have no such item. There, Save downloads the song.
