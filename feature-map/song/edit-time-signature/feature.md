# Add, change and remove time signatures

## What it does

Sets the time signature from the start of any bar. Time signatures are shown as flags on the ruler and decide where the bars are.

## Ways in

- Right-click the ruler and choose Add Time Signature: `add`
- Double-click a time signature on the ruler to change it: `change`
- Right-click a time signature and choose Remove Time Signature: `remove-first`
- Do the same on the ruler of the arrange view and the tempo screen: `other-screens`

## Rules

- [observed] A new time signature goes to the start of the bar that was right-clicked. Remove Time Signature is not offered while none is selected. `add`
- [observed] The numerator stays between 1 and 32. Cancel changes nothing. `change`
- [observed] The arrange view and the tempo screen edit the same time signatures. `other-screens`
- [observed] Delete does not remove the selected time signature. `remove`
- [observed] One undo takes back adding or changing a time signature, and one redo repeats adding. `undo-and-redo`
- [observed] Needs a decision: adding where a time signature already starts does nothing, without a message. What was entered in the dialog is dropped. `add`
- [observed] Needs a decision: a selected time signature can be removed by right-clicking any other place of the ruler. `remove`
- [observed] Needs a decision: the time signature at the start can be removed. The bar numbers then start again from 1 at the next time signature. `remove-first`
- [observed] Needs a decision: removing a time signature is not a step for undo. The next undo takes back the operation before it, and the removal with it. `undo-after-remove`
- [observed] Needs a decision: after the dialog closes, keyboard shortcuts such as Mod+Z do nothing until something else is clicked. `undo-and-redo`

## Pitfalls

- A right-click or a double-click on a flag selects it and also moves the playback position to where you clicked.
- A new time signature starts at 4/4 in the dialog, whatever is in effect there.
