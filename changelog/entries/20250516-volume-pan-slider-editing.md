---
id: 20250516-volume-pan-slider-editing
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/de179c765bfc6a119bf2d35a1de40143d6f6a72c
  - https://github.com/ryohey/signal/commit/56166f0e477c598a3f454ba909b70ff047b60169
  - https://api.github.com/repos/ryohey/signal/deployments/2513811206/statuses
---

## ja

音量やパンのスライダーで既存の設定を変更できるように修正しました。ドラッグ中の細かい変化は、取り消し履歴に1件ずつ追加されなくなりました。

## en

The volume and pan sliders can update existing settings again. A single drag no longer fills the undo history with intermediate values.

## fr

Les curseurs de volume et de panoramique peuvent de nouveau modifier les réglages existants. Un seul glissement n’ajoute plus chaque valeur intermédiaire à l’historique d’annulation.

## zh-Hans

修复了音量和声像滑块无法更新现有设置的问题。拖动一次时，不会再把每个中间值都加入撤销历史。

## zh-Hant

修正音量與聲像滑桿無法更新既有設定的問題。拖曳一次時，不再將每個中間值都加入復原記錄。
