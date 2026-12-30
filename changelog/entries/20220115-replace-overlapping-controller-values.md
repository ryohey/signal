---
id: 20220115-replace-overlapping-controller-values
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/19e2e9f2623852b5bfb3746a0bb8f7751639175d
  - https://api.github.com/repos/ryohey/signal/deployments/487953734/statuses
---

## ja

コントロールイベントを貼り付けたり複製したりしたとき、同じ位置の同じコントローラーに値が重複する問題を修正しました。

## en

Pasting or duplicating control events now replaces existing values for the same controller at the same position.

## fr

Coller ou dupliquer des événements de contrôle remplace désormais les valeurs du même contrôleur au même emplacement.

## zh-Hans

粘贴控制事件或创建其副本时，会替换同一位置上同一控制器的现有值。

## zh-Hant

貼上或複製控制事件時，會取代同一位置上同一控制器的現有數值。
