# Download the song as a MIDI file

## What it does

Gives the song to the browser as a download, without asking for a file.

## Ways in

- Choose Download MIDI File in the File menu: `menu`
- The File menu when signed in [unrecorded: needs an account and the network]
- A song without a file is downloaded under its title [unrecorded: songs in replays have no title without a file]

## Rules

- [observed] The download has the name of the file the song was opened from. `menu`, `dropped-file`
- [observed] A new song is called "no name.mid". `new-song-stays-without-file`
- [observed] After a download the song counts as saved: starting a new song does not ask. `counts-as-saved`
- [observed] Downloading does not give a new song a file: Save still cannot be chosen. `new-song-stays-without-file`
- [observed] A song opened or dropped from a file keeps that file, and Save still overwrites it. `keeps-original-file`, `dropped-file`

## Pitfalls

- Browsers that cannot give the app access to files have no such item. There, Save downloads the song.
