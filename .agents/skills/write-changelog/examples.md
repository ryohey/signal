# Editorial calibration

These examples use changes from signal's history. They illustrate decisions for different baselines. Do not copy them into a new edition without verifying the range.

## Several commits, one musical task

Read `feature-map/song/insert-and-delete-time/feature.md`, especially `insert-range` and `delete-start`. Check the labels in `app/src/localize/localization.ts`.

If the previous edition predates the entire feature, group the new commands (0dfd5d0), selected duration (e486775) and handling of settings at the start (ffb439a) into one lead. The related operation logs (9139de3 and e8e2e61) support the claims. They do not add items.

### 全トラックにまとめて小節を挿入

サビの前に2小節足したいときは、小節の目盛りをサビの先頭から2小節分ドラッグします。選んだ範囲を右クリックして「時間を挿入」を選ぶと、すべてのトラックでサビが2小節後ろに移ります。

逆に、曲の一部を詰めたいときは「時間を削除」を使います。曲の冒頭を削っても、最初のテンポや拍子、各トラックの楽器は変わりません。

### Make room across all tracks

To add two bars before the chorus, drag across two bars on the ruler starting where the chorus begins. Right-click the range and choose Insert Time. The chorus moves two bars later on every track.

To cut a section, select it and choose Delete Time. If you trim the start of the song, the initial tempo, time signature and instruments stay in place.

A note already sounding at the insertion point keeps its length. Avoid a broader claim such as “every note moves.” The headings above are examples of copy, not locale keys.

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
| A feature added and fully reverted before it shipped | Remove the pending draft. No release item. |

For a range containing only the first three rows, return `no-user-visible-changes`. The public output is empty.
