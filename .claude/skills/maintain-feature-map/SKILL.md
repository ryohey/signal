---
name: maintain-feature-map
description: Plan and coordinate the feature map as a whole. Use to add features to the index, hand out exploration, sort out differences between versions, or extend the vocabulary of operation logs. To explore a single feature, use explore-feature instead.
---

# Maintain the feature map

You plan, hand out work, and judge. Leave operating a single feature to `explore-feature`, and investigating a failing log to `repair-replay`.

Read these first: `feature-map/README.md` for the conventions, `feature-map/vocabulary.md` for the words, and `packages/feature-replay/README.md` for the mechanism. Everything in the repository is written in English.

## Add features

1. Collect features from screens, menus, and shortcuts. One feature is what a user does for one purpose. "Move a note" is one feature. "Edit notes" is too big
2. Add a line to the index. The ID is `<area>/<feature>` and never changes later
3. Show the index to a person. People decide how features are divided and named

## Hand out exploration

1. Choose features that are in the index but have no folder. Give each ID to its own `explore-feature`. They write to separate folders, so they can run at the same time. Small features that belong together can go to one agent, one after the other. Try about three first, look at the quality, then do more
2. Check what comes back
   - `pnpm replay lint` and `pnpm replay check <ID> --times 3`
   - Does every rule have a log that checks it?
   - Would the `see` lines of the log really fail if that behavior broke?
   - Is anything in the description a guess that nobody observed?
3. If something is missing, say what, and hand it out again
4. Add fast tests. Pick only behavior that `packages/*-editor` can show, and write it in `feature-map/<ID>/<feature>.test.ts`. Leave behavior that needs the screen to the logs

## Extend the vocabulary

When explorations report missing vocabulary, see whether two or more features need the same word. To add one, change these together:

- `packages/feature-replay/src/steps.ts`, for the form of the step
- `driver.ts` and `driver.test.ts` for places on a canvas, or `page/screen.ts` for buttons and fields
- `feature-map/vocabulary.md`

A place has to be a position in the song or a name. If it needs coordinates or a selector, it is the wrong word.

## Sort out differences between versions

When `pnpm replay check` prints BROKEN or DIFFERENT, find the cause with `repair-replay`, then:

- The behavior changed: show it to a person and let them decide. If it is intended, write the reason and the version in `feature-map/<ID>/differences.md`. If not, report it as a bug
- The layout changed: fix the driver, not the log
- The steps changed: record the log again with the new steps, once a person has accepted them

When everything is settled, run `pnpm replay status` to update `status.md`.

## Only people decide

- Turning `[observed]` into `[confirmed]`
- How features are divided, and their IDs
- Whether a difference between versions is accepted
- Whether behavior marked "Needs a decision" is intended or a bug

Collect these into one list, so they can be answered together.
