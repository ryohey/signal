# Change the theme

## What it does

Switches the app between a dark and a light look. The choice is made in the General section of the Settings dialog.

## Ways in

- Press Settings, then choose Dark or Light in the Theme list: `select-theme`
- The colors of each theme [unrecorded: a log cannot check how things look]

## Rules

- [observed] The theme is Dark until another one is chosen. `select-theme`
- [observed] The chosen theme stays after the page is reloaded, and Dark can be chosen again. `kept-after-reload`

## Pitfalls

- A log can only tell which theme is chosen, not whether the screen has changed.
