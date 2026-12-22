# Share or download a published song

## What it does

The page of a song has two buttons. Download gives the song as a MIDI file. Share opens a dialog with the address of the page, a button to copy it, and buttons for social networks and email.

## Ways in

- Download on the page of a song: `download`
- Share on the page of a song, then Copy or Close: `copy-link`
- The buttons for X, Facebook, WhatsApp, VK, Weibo, and email in the Share dialog: `share-buttons`

## Rules

- [observed] Download writes a MIDI file named after the song. `download`
- [observed] Characters that cannot be part of a file name, such as / and :, become _ in the name of the file. `download-file-name`
- [observed] Share opens a dialog with a Copy button, and Close closes it. `copy-link`
- [observed] Copy and every share button pass on the address of the page. X, WhatsApp, VK, and Weibo also get the title of the song and its author. `share-buttons`
- [observed] A visitor who is not signed in, and so is not the author, can download and share too. `visitor`
- [observed] Needs a decision: the page of a song that is not published, which its author can reach from their own page, offers Download and Share like any other, and does not say that the song is private. `private-song`

## Pitfalls

- There is no button to open the song in the app from its page.
- The message Copied appears after Copy, but a check does not see it while the dialog is open.
- Whether other people can open the address of a private song was not tried.
