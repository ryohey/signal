# Change the language

## What it does

Changes the language of the text in the app. The choice is made in the General section of the Settings dialog.

## Ways in

- Press Settings, then choose a language in the Language list: `select-language`
- The language that is used before anything is chosen [unrecorded: replays always run in an English browser]

## Rules

- [observed] The text changes as soon as a language is chosen, without closing the dialog. `select-language`
- [observed] Another language, or English again, can be chosen at any time from the same list. `switch-back`
- [observed] The language stays after the page is reloaded. `kept-after-reload`
- [observed] Needs a decision: some text stays in English in other languages. In Japanese the Effects section keeps its English name, and in French the Show Note Labels check box does too. `select-language` `switch-back`

## Pitfalls

- The names in the Language list are in English in every language.
- After choosing a language, the list itself has a translated label.
