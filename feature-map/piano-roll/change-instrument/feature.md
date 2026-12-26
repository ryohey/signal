# Change the instrument of a track

## What it does

Chooses which instrument a track plays, in a dialog that lists categories and their instruments. The same dialog can turn a track into a rhythm (drum) track and back.

## Ways in

- Press the instrument button in the toolbar, choose, and press OK: `toolbar-button`
- Double-click the instrument icon of a track in the track list: `track-list-icon`

## Rules

- [observed] OK sets the chosen instrument on the track, and the toolbar button shows its name. `toolbar-button`
- [observed] Clicking a category chooses its first instrument. `category-first-instrument`
- [observed] Only the track whose icon was double-clicked changes, and that track becomes the one being edited. `track-list-icon`
- [observed] Cancel leaves the instrument as it was. `cancel`
- [observed] One undo takes back the change and one redo repeats it. `undo-and-redo`
- [observed] With a MIDI output enabled, choosing an instrument in the list sends its bank and program to the output and plays a short E4 before OK is pressed. The song does not change yet, and Cancel switches the output back. `preview`
- [observed] Checking Rhythm Track lists the drum kits. OK moves the track to channel 10 with the chosen kit, and one undo takes both back. `rhythm-track`
- [observed] Cancel leaves the track on its channel. Unchecking Rhythm Track again brings back the channel and the instrument the dialog opened with. `cancel-rhythm-track`
- [observed] Unchecking Rhythm Track and pressing OK moves the track to the lowest channel no other track uses and sets the first instrument, Acoustic Grand Piano. `rhythm-track-off`

## Pitfalls

- The tab sf1 (soundfont.one) lists instruments from the internet. No log uses it, because the list changes over time.
- The arrow next to OK offers Insert, which is a different feature: see piano-roll/insert-instrument-change.
- A single click on the icon in the track list does not open the dialog.
