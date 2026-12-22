# Show the notes of a scale

## What it does

Marks the notes of a chosen key and scale in the piano roll, as a guide. The marks are drawn on the piano keys and the background, so a replay cannot check them. The song does not change.

## Ways in

- Right-click the piano keys, choose Show Scale and pick a key and a scale in the Scale dialog: `menu`, `choose`
- Right-click the piano keys and choose Hide Scale: `menu`, `choose`

## Rules

- [observed] Show Scale opens the Scale dialog, set to C and Major when no scale is shown. `menu`
- [observed] Hide Scale can only be chosen while a scale is shown. `menu`
- [observed] The chosen key and scale are there again when Show Scale is chosen later. After Hide Scale they start over at C and Major. `choose`
- [observed] The scale is for the piano roll as a whole, not for one track. It is gone after the page is reloaded. `whole-view`
- [observed] The scale does not restrict editing: notes outside it can be drawn and moved. `does-not-restrict`

## Pitfalls

- A scale is applied as soon as it is picked. The dialog has only Close, with nothing to cancel the choice.
