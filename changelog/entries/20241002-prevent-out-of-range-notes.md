---
id: 20241002-prevent-out-of-range-notes
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/ff78f9f35da0c2181675e5637ac87b74252a0c82
  - https://api.github.com/repos/ryohey/signal/deployments/1842993569/statuses
---

## ja

ピアノロールとコントロール欄の高さを変えたあと、鉛筆ツールでMIDIの音域を外れたノートを置ける問題を修正しました。

## en

Fixed a problem where resizing the piano roll and its control pane could let the pencil place notes outside the MIDI pitch range.

## fr

Corrigé un problème qui pouvait laisser le crayon placer des notes hors de la plage MIDI après le redimensionnement du piano roll et du panneau de contrôle.

## zh-Hans

修复了调整钢琴卷与控制区的高度后，铅笔工具可能在 MIDI 音域之外添加音符的问题。

## zh-Hant

修正了調整鋼琴卷軸與控制區的高度後，鉛筆工具可能在 MIDI 音域之外加入音符的問題。
