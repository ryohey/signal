# Choose the grid that notes snap to

## What it does

Sets the step that new notes snap to, from a whole note down to a 128th note, plain, triplet or dotted. Snapping can also be turned off.

## Ways in

- Click the grid number in the toolbar and use the arrows of the popup, or its Triplet and Dotted check boxes: `popup-arrows`, `triplet`, `dotted`
- Turn the mouse wheel over the grid number: `wheel-value`
- Turn snapping on or off with the note button next to the number: `turn-off`

## Rules

- [observed] The grid starts at 8 (eighth notes) with snapping on. A note drawn with the pencil starts on the grid line before the click and is one step long. `default-grid`
- [observed] The arrows of the popup halve or double the step. New notes follow the new step for position and length. `popup-arrows`
- [observed] Turning the wheel up over the number makes the step finer, down makes it coarser. `wheel-value`
- [observed] The number stays between 1 and 128. `range`
- [observed] With snapping off, a note starts exactly where it was clicked. Its length is still one step of the chosen grid. Turning snapping on again restores snapping to the same step. `turn-off`
- [observed] Triplet fits three steps into the time of two. `triplet`
- [observed] Dotted makes the step one and a half times as long. `dotted`
- [observed] Triplet and Dotted cannot both be on: choosing Dotted replaces Triplet. `triplet-or-dotted`
- [observed] Escape closes the grid popup and returns keyboard shortcuts to the piano roll. `return-focus`
- [observed] With the grid at 1, a note starts at the start of its bar, also where bars are in 3/4. Its length is still that of a whole note. `new-bar`

## Pitfalls

- The dotted grid starts again at each bar line, so its lines are not evenly spaced across bars.
