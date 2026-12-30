---
id: 20230916-time-signature-order
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/cfaa70ebb9a8c0dcf402b98d95e301d10f3a2894
  - https://api.github.com/repos/ryohey/signal/deployments/1076747437/statuses
---

## ja

複数の拍子変更がある曲で、拍子が時系列順に適用されず、小節の区切りがずれる問題を修正しました。

## en

Fixed misplaced bar lines when multiple time signature changes were applied out of order.

## fr

Correction d’un décalage des barres de mesure lorsque plusieurs changements de signature rythmique étaient appliqués dans le désordre.

## zh-Hans

修复了曲目含有多处拍号变化时，拍号应用顺序出错导致小节线错位的问题。

## zh-Hant

修正了曲目含有多處拍號變化時，拍號套用順序出錯而導致小節線錯位的問題。
