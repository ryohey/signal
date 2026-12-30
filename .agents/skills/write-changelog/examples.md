# Editorial calibration

These examples use changes from signal's history. They illustrate decisions for different baselines. Do not copy them into a new edition without verifying the range.

## Several commits, one musical task

Read `feature-map/song/insert-and-delete-time/feature.md`, especially `insert-range` and `delete-start`. Check the labels in `app/src/localize/localization.ts`.

If the range covers the whole feature, group the insertion command (0dfd5d0) and selected duration (e486775) into one outcome. Deleting time serves a different goal. Include the behavior at the start of the song (ffb439a) in that second item. The operation logs (9139de3 and e8e2e61) support the claims but add no items.

Japanese output

- 小節の目盛りで範囲を選び、右クリックして「時間を挿入」を選ぶと、すべてのトラックに選んだ範囲と同じ長さの空きができます。
- 「時間を削除」で、曲の一部を全トラックまとめて詰められます。曲の冒頭を削っても、最初のテンポや拍子、楽器の設定は残ります。

English output

- Select a range on the ruler, right-click it and choose Insert Time to make that much room across all tracks.
- Use Delete Time to cut a section across all tracks. Trimming the start of the song preserves the initial tempo, time signature and instrument settings.

A note already sounding at the insertion point keeps its length. Avoid a broader claim such as “every note moves.”

## Same evidence, narrower interval

If the previous release already included both commands but lost settings when trimming the beginning, mention only the fix. Omit the introduction to the feature.

- 「時間を削除」で曲の冒頭を削ると、最初のテンポや拍子、楽器の設定が失われる問題を修正しました。
- Fixed a problem where using Delete Time at the start of a song removed the initial tempo, time signature and instrument settings.

## A technical fix with a visible symptom

For the Firefox startup fix (755e43e), “Updated webgl-react” hides the reason to care. “Fixed startup on all devices” overstates it. Keep the browser and the condition. This example belongs only in Web copy.

- FirefoxでWebGL 2を無効にしていると、signalを開いても画面が真っ白になる問題を修正しました。
- Fixed a blank screen when opening signal in Firefox with WebGL 2 disabled.

A separate failure during editing after graphics recovery has a different trigger. Do not collapse both into “improved stability.”

## When silence is the right result

| Evidence in the range | Decision |
| --- | --- |
| Replay coverage for clearing a selection (48d4c4f) | Skip. A new test alone changes no interaction. |
| Preview URLs in pull requests (24cfd47) | Skip. Only contributors see the change. |
| Internal reorganization with the same observable behavior | Skip, even if it touched many files. |
| A claim that scrolling is faster based only on code structure | Withhold the claim pending evidence. Never invent a percentage. |
| A feature added and fully reverted before it shipped | Resolve the retraction at read time. No release item. |

For a range containing only the first three rows, return `no-user-visible-changes`. The public output is empty.

## Independent page generation

Consider this hypothetical sequence. The letters represent immutable entry IDs.

| Event | Expected result |
| --- | --- |
| A (all platforms) and B (Web only) are written Monday and deployed together | The feed contains A and B. The landing build groups them by their dates. Desktop stays unchanged. |
| A Wednesday deploy includes C (Mac only) and D (Web only, written the previous Sunday) | The feed contains A, B and D. The site shows D in the preceding week. |
| Desktop tag v1.1.0 covering those changes is published on Wednesday | Desktop shows A and C under v1.1.0. Only C needs a Mac label. The Web page is unchanged. |
| Identical deployment or tag is processed again | Neither page gains an item. No write to main. |
| A wording correction supersedes A the following week | A keeps its original ID and date. A user who already saw all entries gets the update toast without a history link. |
| Windows last shipped v1.0.0 and Mac last shipped v1.1.0 | A remains eligible for the next Windows submission. Mac does not repeat A or C. |

If a change ships on Web and is reverted before either desktop tag includes it, keep the historical Web entry. Omit the addition and its reversal from Desktop when they have no net effect there.
