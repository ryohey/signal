# Add, duplicate and delete tracks from the arrange view

## What it does

Changes which tracks the song has without leaving the arrange view.

## Ways in

- Right-click a track name and choose Add Track: `add-track`
- Right-click a track name and choose Duplicate Track: `duplicate-track`
- Right-click a track name and choose Delete Track: `delete-track`

## Rules

- [observed] Add Track puts an empty, unnamed track right below the clicked one, on a channel no other track uses. `add-track`
- [observed] Duplicate Track puts a copy right below the clicked one, with the same name, notes and other changes, but on a channel no other track uses. `duplicate-track`
- [observed] When the clicked track is in the selected range, the copy does not join the range. Delete then only clears the original. `duplicate-below-selection`
- [observed] Delete Track removes the track at once, without asking. `delete-track`
- [observed] One undo takes back adding, duplicating or deleting. A deleted track comes back with its contents. `add-track` `duplicate-track` `delete-track`
- [observed] The conductor track offers only Add Track, which puts the new track directly below it. `conductor-track`
- [observed] When the song has only one track besides the conductor track, Delete Track is not offered. `only-track`

## Pitfalls

- Right-clicking inside the grid opens the menu for the selected range, not this one.
