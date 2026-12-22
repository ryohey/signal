# @signal-app/feature-replay

## Purpose

Replays the operation logs of [`feature-map`](../../feature-map/README.md) against any build of the app, and compares the resulting songs between versions.

## Entry Point

`pnpm replay` in the repository root runs `src/cli.ts`. Run it without arguments for the list of commands.

The package also exports the song helpers and `lintFeatureMap`, which the fast tests in `feature-map` use. These do not need a browser.

## Responsibilities

- Define the vocabulary of operation logs and reject everything outside of it (`steps.ts`).
- Turn meaningful places, such as "the note at tick 960", into positions on the screen (`driver.ts`).
- Perform the steps in Chromium, one fresh page per replay (`replay.ts`, `page.ts`).
- Read the song back by saving it, and compare it with the log and with the baseline version (`song.ts`, `see.ts`).
- Build and serve versions of the app (`targets.ts`).
- Check the rules of the feature map (`featureMap.ts`).

## Design Notes

- Logs never contain pixels or selectors. When the layout of a new version differs, add or change a driver and leave the logs alone.
- A driver only converts. It does not retry or correct, because that would hide faults of the app.
- The song is checked after every step, not only where a log has a `see` step. That is how `check` finds differences nobody thought of.
- `save` replays a draft three times, then once more without each of its operations. An operation nobody would miss is reported.
- Events are dispatched inside the page and WebGL draw calls are skipped, which keeps a replay well below a second. `look` draws normally.
- Builds, worktrees, and drafts live in `.replay` in the repository root, which git ignores. Replays have no network access.
- The CLI runs TypeScript directly with Node.js, so the sources use only erasable syntax and import with the `.ts` extension.
- `pnpm test` does not replay logs, because CI has no builds to replay against.

## Limitations

- One driver covers `main` and `remove-root-store`. The store release needs its own, since its keys are lower.
- There are no steps for scrolling, zooming, selecting a track, or playing. Targets have to be on the screen.
- Operating systems and other browsers are not covered.
