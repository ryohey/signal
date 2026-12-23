# Play published songs

## What it does

Plays published songs on the pages of the community, without opening them in the app. A player at the bottom of the page shows the song that was chosen last, with its title and author, and has buttons for the previous song, play or pause, and the next song.

## Ways in

- Click a song in the list of recent tracks: `play-from-list`
- Click a song in the list on the page of an author: `play-from-author-page`
- The large button on the page of a song: `play-from-song-page`
- Play or pause in the player at the bottom: `pause-and-resume`
- Previous and next in the player at the bottom: `next-and-previous`
- Pause with the same button: `pause-on-song-page`

## Rules

- [observed] Clicking a song in a list plays it, and clicking it again pauses it. `play-from-list`
- [observed] Playing stops by itself at the end of the song. `play-from-list`
- [observed] Play in the player at the bottom continues from where the song was paused. `pause-and-resume`
- [observed] Clicking a paused song in the list starts it again from the beginning. `list-starts-over`
- [observed] Music keeps playing when moving to the page of the song. `play-from-song-page`
- [observed] The large button on the page of the song that is playing pauses it. `pause-on-song-page`
- [observed] The large button on the page of another song plays that song instead. `play-from-song-page`
- [observed] Next plays the song below in the list, and previous the one above. Both go around at the ends of the list. `next-and-previous`
- [observed] Previous also starts playing when the player is paused. `next-and-previous`
- [observed] A play is added to the count of the song a few seconds after it starts. The page shows the new number after reloading. `play-count`

## Pitfalls

- The sound itself cannot be checked. The logs check the button of the player and the title shown in it.
