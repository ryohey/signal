# Change the theme

## What it does

Switches the app between a dark and a light look. The choice is made in the General section of the Settings dialog.

## Ways in

- Press Settings, then choose Dark or Light in the Theme list: `select-theme`

## Rules

- [observed] Light makes the backgrounds of the piano roll white and very light gray, and the notes a lighter blue. A note looks the same again in Dark. `colors`
- [observed] In the arrange view Light turns the background and the track names light too. The note lines stay the same blue. `arrange-colors`
- [observed] The theme is Dark until another one is chosen. `select-theme`
- [observed] The chosen theme stays after the page is reloaded, and Dark can be chosen again. `kept-after-reload`

## Pitfalls

- Reloading the page starts a new empty song, so a note has to be drawn again to see its color.
