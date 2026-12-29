# Insert and delete time

## What it does

Makes room in the middle of a song, or cuts a part out of it, in every track at once.

## Ways in

- Right-click the ruler, choose Insert Time and give a number of bars or beats: `insert-bars`, `insert-beats`
- Drag on the ruler to select a range, right-click the range and choose Insert Time or Delete Time: `insert-range`, `delete`
- Do the same on the ruler of the arrange view and the tempo screen: `other-screens`

## Rules

- [observed] Everything from the right-clicked place on moves later, in every track. A note that is still sounding there keeps its place and length. `insert-bars`, `insert-beats`
- [observed] On a selected range, Insert Time asks nothing. It adds the length of the range, at the start of the range. `insert-range`
- [observed] At the start of the song, notes move but the tempo, instruments and other settings stay. `insert-at-start`
- [observed] Delete Time removes the notes that start in the range and moves everything after it earlier. A note that starts before the range keeps its length, even when it reaches into the range. `delete`
- [observed] Delete Time also removes the settings in the range, such as time signatures. What follows then goes by the ones before the range. `delete-settings`
- [observed] When the range is at the start of the song, the tempo, time signature, instruments and other settings stay in effect. `delete-start`
- [observed] The range snaps outwards to the grid. `delete`
- [observed] A range can start right at a time signature, by dragging in the space above its flag. `from-time-signature`
- [observed] Delete Time is only offered on the selected range. `outside-range`
- [observed] A click on the ruler, or anywhere else, clears the range. `click-clears-range`, `click-elsewhere-clears-range`
- [observed] One undo takes back inserting or deleting. `insert-bars`, `insert-range`, `delete`

## Pitfalls

- A right-click outside the range clears it. Insert Time then asks for the length.
- A tempo or instrument change in the range is lost, unless the range is at the start of the song.
- A drag that starts on the flag of a time signature moves it instead of selecting a range.
- In the arrange view, the same drag also selects the range in every track.
- Bars and beats are as long as they are right before the place where time is inserted.
