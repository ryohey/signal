# Open a cloud song from its address

## What it does

Every song in the cloud has an address, `/edit?song=<id>`, that opens it in the app. The address bar shows it while the song is open, so the song can be bookmarked and is still there after a reload. For everyone else, the address of a public song opens it as a new song, so the original stays as it is. The pages of signal-community lead there.

## Ways in

- Reload the page, or open a bookmark, while a cloud song is open: `reload`, `open-from-list`
- Open the address of a public song of another account: `public-song-of-other-account`
- Open the address of a public song without a user: `public-song`

## Rules

- [observed] A song has its address as soon as it is saved to the cloud. Later saves update that song. `reload`
- [observed] A song opened from the list of cloud files has its address too. `open-from-list`
- [observed] A new song has no address, so a reload starts with an empty song. `new-song-leaves-address`
- [observed] Without a user, the dialog for signing in opens for a private song. The song opens after that. `asks-to-sign-in`
- [observed] A public song of another account opens as a new song that is not in the cloud. A message says "Opened as a new song. The original stays as it is.". Saving it creates a song of the user. `public-song-of-other-account`
- [observed] A public song also opens like that without a user, and does not ask to sign in. `public-song`
- [observed] When the user signs in after that and the song is their own, it opens again as the one in the cloud. `own-public-song-signed-out`
- [observed] A private song of another account does not open. A message says "Song not found, or it is private". `other-account`
- [observed] Unsaved work from before the reload is offered on top of the opened song. Delete keeps the opened song. `unsaved-work-is-offered`

## Pitfalls

- Logs reload the page to open the address of a song.
- Restore brings back unsaved work as a song that is not in the cloud, so its address is gone.
- The desktop app has no address bar and leaves the address alone.
- The address loses the ID when a song opens as a new one, so a reload does not open it again.
