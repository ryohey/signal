# Find published songs and their authors

## What it does

Shows the songs that people have published, on pages outside the app. There is a list of recent tracks, a page for each song, and a page for each author with their tracks. No account is needed to look at them.

## Ways in

- The list of recent tracks on the home page: `recent-tracks`
- The page of a song, by clicking its title in the player at the bottom: `song-page`
- The page of an author, by clicking the name on the page of a song: `author-from-song-page`
- The page of an author, by clicking the name in the player at the bottom: `author-from-player`
- Your own page, with Profile in the menu under your name: `own-page-from-menu`

## Rules

- [observed] The list of recent tracks shows published songs and leaves out songs that are only saved, also to their owner. `recent-tracks`
- [observed] The list can be seen without signing in. `recent-tracks`
- [observed] The title in the player at the bottom leads to the page of the song, which has buttons to download and share it. `song-page`
- [observed] The name of the author on the page of a song leads to the page of the author, with their tracks. `author-from-song-page`
- [observed] Your own page also lists your songs that are not published, marked Private. `own-page-from-menu`
- [observed] The page of an author shows other people, including visitors who are not signed in, only the published songs. `others-see-only-published`

## Pitfalls

- Clicking a song in a list plays it and does not open its page. The page is reached from the title in the player at the bottom.
- A song appears in the player only after it has been played.
- On your own page, a song that was never published is listed without the name of its author.
