---
id: 20230729-audio-export-with-tempo-changes
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/c1ff6cc2963f0738af76b863e745480c56ae9bc5
  - https://api.github.com/repos/ryohey/signal/deployments/1005698539/statuses
---

## ja

途中でテンポが変わる曲を音声に書き出すと、その後の音のタイミングがずれる問題を修正しました。

## en

Fixed audio exports that could put notes out of time after a tempo change.

## fr

Les exports audio placent désormais correctement les notes qui suivent un changement de tempo.

## zh-Hans

修复了导出含有速度变化的曲目时，变化之后的音符时机可能出现偏移的问题。

## zh-Hant

修正了匯出含有速度變化的曲目時，變化之後的音符可能出現時間偏差的問題。
