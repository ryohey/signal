# Change effects and synthesizer settings

## What it does

Sets how strong the reverb, chorus, delay and variation effects of the built-in synthesizer are, and changes its advanced settings.

## Ways in

- Press Settings, then Effects, then move a slider: `effect-levels`
- In the Effects section, press Advanced Synthesizer Settings: `advanced`
- Applying a new sample rate with the Reload button [unrecorded: the replay cannot follow a reload that the app starts itself]
- How the settings sound [unrecorded: needs a SoundFont]

## Rules

- [observed] The four effect levels start at 100% and are kept when the dialog is closed and opened again. `effect-levels`
- [observed] Max Voices takes a number such as 100. 0 and 5000 are not taken, and the field goes back to the number in use. `advanced`
- [observed] Choosing another sample rate first asks whether to reload. After Cancel, the advanced settings are shown again. `advanced`
- [observed] Reset puts the advanced settings back to their defaults, but leaves the effect levels as they are. `reset`
- [observed] Effect levels and advanced settings stay after the page is reloaded. `kept-after-reload`

## Pitfalls

- The Settings dialog opens again on the section that was last shown, so the word Effects is then on the screen twice.
