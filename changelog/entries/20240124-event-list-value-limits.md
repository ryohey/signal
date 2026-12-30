---
id: 20240124-event-list-value-limits
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/9c1add9e001411591c791e6cc71541a9ae208286
  - https://api.github.com/repos/ryohey/signal/deployments/1288200225/statuses
---

## ja

イベントリストでベロシティやコントロールチェンジを編集すると、値がMIDIの範囲内に収まるようになりました。

## en

The event list now keeps values such as velocity and control changes within their MIDI ranges when you edit them.

## fr

La liste d’événements limite maintenant les valeurs de vélocité et de changement de contrôle à leurs plages MIDI lors de la modification.

## zh-Hans

在事件列表中编辑力度或控制变更时，数值现在会保持在 MIDI 允许的范围内。

## zh-Hant

在事件清單中編輯力度或控制變更時，數值現在會保持在 MIDI 允許的範圍內。
