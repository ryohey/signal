# Show note names on notes

## What it does

Writes the name of its pitch, such as C4, on each note in the piano roll. A check box in the Settings dialog turns this on and off.

## Ways in

- Press Settings, then the Show Note Labels check box in the General section: `toggle`
- Whether the names are drawn on the notes [unrecorded: notes are a picture that a log cannot read]

## Rules

- [observed] Note names are on until they are turned off. Pressing the check box again turns them back on. `toggle`
- [observed] The setting stays after the page is reloaded. `kept-after-reload`

## Pitfalls

- The names on the piano keys, such as C4, are not controlled by this check box.
