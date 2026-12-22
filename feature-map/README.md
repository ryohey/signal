# Feature Map

What signal can do, written down in four layers, from the most stable to the least. When a version is rebuilt, the upper layers stay and the lower ones need repair.

| Layer | Content | Where | Changes when |
| --- | --- | --- | --- |
| 1 | Index of features | this README | a feature is added or removed |
| 2 | Description of a feature | `<ID>/feature.md` | someone decides to change the behavior |
| 3 | Operation logs | `<ID>/<name>.jsonl` | the steps to do something change |
| 4 | Fast tests | `<ID>/*.test.ts` | the internals change |

## Index

An ID is also the path of the folder. Once given, an ID never changes.

| ID | Feature | Where in the app |
| --- | --- | --- |
| [`piano-roll/move-note`](piano-roll/move-note/feature.md) | Move a note | Piano roll |
| [`arrange/move-selection`](arrange/move-selection/feature.md) | Move a selection | Arrange view |
| [`tempo/change-tempo`](tempo/change-tempo/feature.md) | Change the tempo | Tempo screen, transport bar |

## Usage

```sh
pnpm install
pnpm --dir packages/feature-replay exec playwright install chromium   # first time only
git fetch origin
pnpm replay build main                # the baseline
pnpm replay build remove-root-store   # the version to compare
pnpm replay check                     # replay every log on both and compare
pnpm replay status                    # write the result to status.md
```

Add other versions with `pnpm replay build <name> --ref <branch or tag>`. The fast tests run without a browser: `pnpm --dir feature-map test`.

See [vocabulary.md](vocabulary.md) for how to write logs, and [packages/feature-replay](../packages/feature-replay/README.md) for how they are replayed.

## Conventions

- Everything in this folder is written in English.
- Every rule in a description is marked `[observed]` or `[confirmed]`. `[observed]` is what an AI saw the baseline do. `[confirmed]` is what a person has accepted as correct. Only people may write `[confirmed]`.
- Every entry under "Ways in" has at least one log. If there is none yet, write `[unrecorded: reason]`.
- Logs contain no screen coordinates and no CSS selectors.
- Differences between versions that are fine go into `differences.md` in the folder of the feature, with the reason.

`pnpm replay lint` checks the conventions that a program can judge.
