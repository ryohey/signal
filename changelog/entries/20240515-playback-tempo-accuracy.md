---
id: 20240515-playback-tempo-accuracy
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/6d56ebba4606b50fe54292e0e69a182db40f0ef0
  - https://api.github.com/repos/ryohey/signal/deployments/1514522994/statuses
---

## ja

再生中の端数のタイミングを保持するようにし、設定したテンポと実際の再生速度がずれる問題を修正しました。

## en

Fixed a timing error that could make playback drift from the set tempo.

## fr

Corrigé un problème de minutage qui pouvait décaler la lecture par rapport au tempo défini.

## zh-Hans

修复了计时误差可能导致实际播放速度偏离设定速度的问题。

## zh-Hant

修正了計時誤差可能導致實際播放速度偏離設定曲速的問題。
