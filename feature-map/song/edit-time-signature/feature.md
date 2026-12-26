# Add, change, move and remove time signatures

## What it does

Sets the time signature from the start of any bar. Time signatures are shown as flags on the ruler and decide where the bars are.

## Ways in

- Right-click the ruler and choose Add Time Signature: `add`
- Double-click a time signature on the ruler to change it: `change`
- Drag a time signature on the ruler to another bar: `move`, `move-in-arrange`
- On a touch screen, drag it with one finger: `move-finger`
- Right-click a time signature and choose Remove Time Signature: `remove-first`
- Right-click a bar that a time signature cuts short and choose Fill Up Incomplete Bar: `complete-measure`
- Right-click it and choose Delete Incomplete Bar: `delete-measure`
- Do the same on the ruler of the arrange view and the tempo screen: `other-screens`

## Rules

- [observed] A new time signature goes to the start of the bar that was right-clicked. Remove Time Signature is not offered while none is selected. `add`
- [observed] The numerator stays between 1 and 32. Cancel changes nothing. `change`
- [observed] Adding a time signature does not move later time signatures or notes. The last bar before the next time signature can end up shorter than the others. `complete-measure`
- [observed] A dragged time signature snaps to the closest bar. Notes stay where they are. One undo takes the whole drag back. `move`
- [observed] The time signature at the start cannot be dragged, and no other one can be dropped on it. `move-first`
- [observed] Dragging a time signature in the arrange view does not select a range. `move-in-arrange`
- [observed] Fill Up Incomplete Bar adds the missing time to the end of that bar. Everything after it moves later. One undo takes it back. `complete-measure`
- [observed] Delete Incomplete Bar takes that bar out. Everything after it moves earlier. One undo takes it back. `delete-measure`
- [observed] The arrange view and the tempo screen edit the same time signatures. `other-screens`
- [observed] Delete does not remove the selected time signature. `remove`
- [observed] One undo takes back adding or changing a time signature, and one redo repeats adding. `undo-and-redo`
- [observed] Needs a decision: adding where a time signature already starts does nothing, without a message. What was entered in the dialog is dropped. `add`
- [observed] Needs a decision: a selected time signature can be removed by right-clicking any other place of the ruler. `remove`
- [observed] Needs a decision: the time signature at the start can be removed. The bar numbers then start again from 1 at the next time signature. `remove-first`
- [observed] Removing a time signature is a step for undo. `undo-after-remove`
- [observed] Keyboard shortcuts such as Mod+Z work right after the dialog closes. `undo-and-redo`

## Pitfalls

- Fill Up Incomplete Bar and Delete Incomplete Bar are only in the menu when the right-click was on such a bar. It is hatched on the ruler.
- A right-click or a double-click on a flag selects it and also moves the playback position to where you clicked.
- A new time signature starts at 4/4 in the dialog, whatever is in effect there.
- In the arrange view, Chrome can take a finger near the lower edge of the ruler for a touch on the tracks below. Touch the upper part of the flag.
