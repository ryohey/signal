---
id: 20240728-valid-tempo-input
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/b77361ee7de6619a35e2d6dca979cfefd1cb265b
  - https://api.github.com/repos/ryohey/signal/deployments/1680633461/statuses
---

## ja

再生コントロールでBPMの入力欄を編集中に、空欄などがテンポの値として適用される問題を修正しました。

## en

Fixed a problem where an empty or invalid value in the playback controls could be applied as the tempo.

## fr

Corrigé un problème qui pouvait appliquer une valeur vide ou invalide comme tempo lors de la saisie dans les commandes de lecture.

## zh-Hans

修复了编辑播放控件中的 BPM 数值时，空白或无效的输入可能被用作速度的问题。

## zh-Hant

修正了編輯播放控制區中的 BPM 數值時，空白或無效的輸入可能被用作曲速的問題。
