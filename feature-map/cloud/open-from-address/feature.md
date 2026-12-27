# Open a cloud song from its address

## What it does

Every song in the cloud has an address, `/edit?song=<id>`, that opens it in the app. The address bar shows it while the song is open, so the song can be bookmarked and is still there after a reload. For everyone else, the address of a public song opens it as a new song, so the original stays as it is. The pages of signal-community lead there.

## Ways in

- Reload the page, or open a bookmark, while a cloud song is open: `reload`, `open-from-list`

## Rules

- [observed] A song has its address as soon as it is saved to the cloud. Later saves update that song. `reload`
- [observed] A song opened from the list of cloud files has its address too. `open-from-list`
- [observed] A new song has no address, so a reload starts with an empty song. `new-song-leaves-address`
- [observed] Without a user, the dialog for signing in opens. The song opens after that. `asks-to-sign-in`
- [observed] A private song of another account does not open. A message says "Song not found, or it is private". `other-account`
- [observed] Unsaved work from before the reload is offered on top of the opened song. Delete keeps the opened song. `unsaved-work-is-offered`

## Pitfalls

- Logs reload the page to open the address of a song.
- Restore brings back unsaved work as a song that is not in the cloud, so its address is gone.
- The desktop app has no address bar and leaves the address alone.
