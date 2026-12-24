# Open a cloud song from its address

## What it does

Every song in the cloud has an address, `/edit?song=<id>`, that opens it in the app. The address bar shows it while the song is open, so the song can be bookmarked and is still there after a reload. The address works only for the owner of the song. The pages of the community lead there with Edit.

## Ways in

- Reload the page, or open a bookmark, while a cloud song is open: `reload`, `open-from-list`
- Click Edit next to a song on your own page: `edit-from-own-page`
- Click Edit on the page of a song of your own: `edit-from-song-page`

## Rules

- [observed] A song has its address as soon as it is saved to the cloud. Later saves update that song. `reload`
- [observed] A song opened from the list of cloud files has its address too. `open-from-list`
- [observed] A new song has no address, so a reload starts with an empty song. `new-song-leaves-address`
- [observed] Edit opens the app in a new tab. `edit-from-own-page`, `edit-from-song-page`
- [observed] Without a user, the dialog for signing in opens. The song opens after that. `asks-to-sign-in`
- [observed] The song of another account does not open. A message says "Song not found, or it belongs to another account". `other-account`
- [observed] Unsaved work from before the reload is offered on top of the opened song. Delete keeps the opened song. `unsaved-work-is-offered`

## Pitfalls

- Logs cannot follow a link into a new tab. They reload the page to open the address of a song.
- Restore brings back unsaved work as a song that is not in the cloud, so its address is gone.
- The desktop app has no address bar and leaves the address alone.
