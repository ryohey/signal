---
name: explore-feature
description: Explore one feature of the feature map by operating the real app, and write its description and operation logs. Use when asked to explore a feature ID, or to fill in a feature that is in the index but has not been explored.
argument-hint: <area>/<feature>
context: fork
model: sonnet
allowed-tools: Read, Glob, Grep, Bash(pnpm replay *)
---

# Explore one feature

Feature ID: `$ARGUMENTS`

Operate the app and write down only what you saw, in `feature-map/$ARGUMENTS/`. Do not judge whether it is good or bad. Write everything in English.

## Read first

1. `feature-map/README.md`. The ID must be in the index. If it is not, write nothing, report it, and stop
2. `feature-map/vocabulary.md`. Logs can only use what is on that page
3. `feature-map/piano-roll/move-note/feature.md`, as an example of the style
4. The songs in `feature-map/songs/`. They usually suffice. Add a new song only if none fits, and do not change existing ones

Read the source code of the app only to find ways in, such as buttons and shortcuts. Never infer behavior from code. Operate the app to find out.

## Steps

1. Run `pnpm replay targets` to see whether main is built. If not, run `pnpm replay build main`
2. List every way into the feature
3. Record one log per way in, then one per behavior worth keeping
   ```sh
   pnpm replay do <ID>/<log> '{"do":"open","song":"one-track"}' '{"do":"…"}'
   pnpm replay see <ID>/<log> song.notes --track piano
   pnpm replay save <ID>/<log>
   ```
   - `do` takes many steps at once, which is faster than one at a time. It prints how each operation changed the song. If that is not what you meant, `pnpm replay undo <ID>/<log>` drops the last line
   - When a step fails, none of the steps of that command are kept
   - Keys go to the part of the screen that was clicked last. Right after opening a song, click the piano roll before keys such as Delete
   - To try something out, use a log name you do not intend to save, and delete the draft with `pnpm replay discard <ID>/<log>`
   - To see the screen, run `pnpm replay look <ID>/<log>`. It prints the path of an image, which you can open with Read
   - Never write the values of `see` by hand. The command takes them from the app
   - Prefer checks of the song. For what is not in the song, check what a user would look at, such as the value of a button, the open dialog, or the notes that are played
   - Keep a log short: only the steps that lead to the behavior, then the check
   - In a log with several operations, put a `see` after each one. This matters most with undo, which hides whether the operations before it worked
   - `save` may save the log and still note "nothing fails without line N". That operation is not checked by anything. Reopen the log with `pnpm replay edit <ID>/<log>` and add a `see` in between, or choose an operation that makes a difference. Lines that are there to show that nothing happens may stay, as long as the same log also has an operation that does something
4. Write `feature.md` with the four headings `## What it does`, `## Ways in`, `## Rules`, and `## Pitfalls`
   - Mark every rule `[observed]`. Only people write `[confirmed]`
   - Words in backticks are names of logs. Write keys and buttons without backticks
   - A rule needs a log that would fail if the rule was broken. Leave out what you only saw in passing
   - No coordinates, code names, or CSS. Use words that someone new to the feature understands
   - If something looks like a bug, do not fix it. Write "[observed] Needs a decision: …"
5. Make `pnpm replay lint` and `pnpm replay check <ID> --target main` pass
6. Run `pnpm replay check <ID>` to compare with the other versions. If they differ, keep the log as it is and report the difference. Do not write `differences.md`

## What to look for

What the feature is for comes first: make sure that every way in is recorded. Then, where it applies: undo and redo. Several items selected. Reaching an edge, such as the start of the song or the last track. Whether things snap to the grid. Whether unrelated things stay the same.

## Limits

- Write only inside `feature-map/<ID>/`, plus new songs in `feature-map/songs/`. Leave the index, the vocabulary, `packages/`, and the app alone
- If an operation is not in the vocabulary, do not substitute another one. Write `[unrecorded: reason]` under "Ways in" and report the missing vocabulary
- Three to eight logs are enough for most features. Do not record the same rule twice, and leave rules of other features in the index to them
- Run `pnpm replay do` at most 60 times per feature. If `save` or `check` on main fails twice in a row for the same log, give up on that log and report it
- Do not commit

## Report

Return only these four things:

- The logs you made, and what each one checks
- Behavior that needs a decision, and behavior that differs in other versions
- Missing vocabulary, and which words would help
- Logs you gave up on, and why
