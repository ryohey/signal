# @signal-app/feature-replay

## Purpose

Replays the operation logs of [`feature-map`](../../feature-map/README.md) against any build of the app, and compares the resulting songs between versions.

## Entry Point

`pnpm replay` in the repository root runs `src/cli.ts`. Run it without arguments for the list of commands.

The package also exports the song helpers and `lintFeatureMap`, which the fast tests in `feature-map` use. These do not need a browser.

## Responsibilities

- Define the vocabulary of operation logs and reject everything outside of it (`steps.ts`).
- Turn meaningful places, such as "the note at tick 960", into positions on the screen (`driver.ts`).
- Find buttons and fields by the text or the icon on them (`page/screen.ts`).
- Perform the steps in Chromium, one fresh page per replay (`replay.ts`, `page/input.ts`).
- Stand in for files, the clipboard, dialogs of the browser, and MIDI devices (`page/environment.ts`).
- Send what a build asks Firebase to the emulators, and stand in for the sign-in window (`page/cloud.ts`).
- Read the song back by saving it, and compare it with the log and with the baseline version (`song.ts`, `see.ts`).
- Do random operations in two versions side by side, and cut what differs down to the needed steps (`fuzz.ts`).
- Build and serve versions of the app (`targets.ts`).
- Start the packaged desktop app and run the scripts for it (`desktop/`).
- Check the rules of the feature map (`featureMap.ts`).

## Design Notes

- Logs never contain pixels or selectors. When the layout of a new version differs, add or change a driver and leave the logs alone.
- A driver only converts. It does not retry or correct, because that would hide faults of the app.
- The song is checked after every step, not only where a log has a `see` step. That is how `check` finds differences nobody thought of.
- `save` replays a draft three times, then once more without each of its operations. An operation nobody would miss is reported.
- Events are dispatched inside the page and WebGL draw calls are skipped, which keeps a replay well below a second. `look` and logs that check a color draw normally.
- The page has a clock of its own that only moves when a step says so (`page/clock.ts`). That makes playback fast and gives the same result every time.
- The page gets the same random numbers in every replay, so what is random in the app, such as humanizing notes, can be checked and compared.
- Playing is observed through a MIDI output, which is an official interface of the browser, so it does not depend on the synthesizer of a version.
- The ruler tells the driver how far the song is scrolled and zoomed. It is drawn on a canvas, so the page listens to what is written there.
- Events made by a script do not move the focus or trigger the clipboard. `page/input.ts` adds what a browser would do.
- Fingers are the exception: `replay.ts` sends real touches through the DevTools protocol. The browser decides whether a touch becomes a click, a scroll, or nothing at all, and that is what logs with fingers are about.
- `page/desktop.ts` stands in for the main process of the desktop app, and `page/bluetooth.ts` for a Bluetooth keyboard. `removeWebGL2` in `page/runtime.ts` makes the page believe that there is only WebGL 1. Logs ask for them, because they change what the app shows.
- Exports run in real time and are checked by their length and level, not sample by sample.
- A log that checks a color is the only one that draws. The color of a single pixel is read, with a small tolerance, so that a different layout does not matter.
- Builds, worktrees, and drafts live in `.replay` in the repository root, which git ignores. Replays have no network access except to the Firebase emulators on this machine.
- One driver covers all versions so far. The store version does not mark what is selected in its markup, so `page/markers.ts` adds the marks newer versions have.
- Every replay that uses the cloud has a Firebase project of its own, so replays do not see each other's songs. `targets.ts` puts its name into the served scripts.
- While somebody is signed in, the song is read through Export MIDI, because Save would write to the cloud. The file is refused afterwards, so that the app does not take the song for saved.
- Scripts for the desktop app press keys through the operating system (`desktop/keyboard.ts`), because keys from Playwright skip the menu bar.
- The CLI runs TypeScript directly with Node.js, so the sources use only erasable syntax and import with the `.ts` extension.
- `pnpm test` does not replay logs, because CI has no builds to replay against.

## Limitations

- Logs replay only the page of the desktop app. Its main process, in `electron/`, is covered by the scripts for the desktop app, except for the dialogs of the operating system, which are stood in for.
- The app has no labels for assistive technology, so icons are recognized by their shape. A new icon needs a new entry in `page/screen.ts`.
- What is heard during playback, the picture as a whole, and everything that needs the network are not covered.
- Operating systems and other browsers are not covered.
