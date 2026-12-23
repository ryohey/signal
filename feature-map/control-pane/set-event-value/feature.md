# Set the value of controller events with a number

## What it does

Gives the selected points of the control pane one value, typed into a dialog or picked from the numbers beside the graph.

## Ways in

- Select points, right-click, choose Set Value, type a number and press OK: `context-menu`
- Press Enter instead of OK: `enter-and-range`
- Click a number beside the graph while points are selected: `axis-label-selected`
- Click a number beside the graph with nothing selected: `axis-label-no-selection`
- Edit the value in the event list [unrecorded: belongs to event-list/edit-event]

## Rules

- [observed] The dialog starts with the value of the first selected point, and all selected points get the new value. `context-menu`
- [observed] A number above the range becomes the highest value. `enter-and-range`
- [observed] Cancel and Escape change nothing. `cancel`
- [observed] Pitch bend is shown and typed with 0 in the middle. `pitch-bend`
- [observed] With nothing selected, a number beside the graph puts an event at the playback position, or changes the one already there. `axis-label-no-selection`
- [observed] One undo takes back the whole change, and one redo repeats it. `undo-and-redo`
- [observed] Needs a decision: after the dialog closes, keys such as Mod+Z do nothing until something is clicked. Undo in the Edit menu works. `keys-after-dialog`

## Pitfalls

- With the pencil tool, the right-click that opens the menu also draws an event.
- Set Value is only offered while points are selected.
