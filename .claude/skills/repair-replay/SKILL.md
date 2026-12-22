---
name: repair-replay
description: Investigate an operation log that does not replay, or gives a different result, on a new version, and sort out the cause. Use when `pnpm replay check` prints BROKEN or DIFFERENT.
argument-hint: <area>/<feature>/<log> <version>
context: fork
model: sonnet
allowed-tools: Read, Glob, Grep, Bash(pnpm replay *)
---

# Investigate a failing operation log

Subject: `$ARGUMENTS` (the ID of the log, and the version it fails on)

A log records how the baseline (main) behaves. If you bend the log until it passes, nobody notices what broke. **The goal is to find the cause, not to make it pass.**

## Steps

1. Read `feature-map/<feature>/feature.md` and the `.jsonl` file
2. Replay the log three times on both versions
   ```sh
   pnpm replay check <ID> --target main --target <version> --times 3
   ```
3. Find the first line that differs. On both versions, make a draft that ends just before that line, and compare the screens. Images are saved under the name of the draft, so use a separate name for each version
   ```sh
   pnpm replay do repair/<version>/<log> '<line 1>' '<line 2>' … --target <version>
   pnpm replay look repair/<version>/<log> --target <version>
   ```
   Draft names may only contain lowercase letters, digits, and hyphens
4. If you need to, compare the sources of both versions in `.replay/worktrees/<version>/`
5. Choose one cause from this table

| What you see | Cause | What to do |
| --- | --- | --- |
| It fails on main too, or the result varies between runs | The log or the replay is unstable | Change nothing and report it |
| The operation arrives, but the song is different | The behavior changed | Change nothing. Report it as a difference in behavior, with the code that seems related. A person decides whether it is fine |
| The position is off and something else is pressed | The layout changed | Report what has to change in `packages/feature-replay/src/driver.ts` |
| The steps themselves changed, for example a button is gone | The way in changed | Report a proposal for the new steps |

## Limits

- Do not change the `see` values of a log to match the new version
- Do not change `feature.md`, `differences.md`, the driver, or the app. Return a proposal only
- Do not add waits or retries to make it pass
- Do not commit

## Report

- The cause, one of the four in the table, and why you think so. Include the line that differs and the result on both versions
- If the layout or the way in changed, a proposal: which file to change, and how
- If you are not sure, say so, and say what you would need to know to decide
