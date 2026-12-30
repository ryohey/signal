---
id: 20200928-reset-sounds-between-songs
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/1c8b0ee108452dcc96826b941f9d0e032d9365a3
  - https://github.com/ryohey/signal/commit/6b31364d3dea4e2e7677c7fba95a02fd3f6c56ac
  - https://api.github.com/repos/ryohey/signal/deployments/273584617/statuses
---

## ja

曲を切り替えたときに、前の曲の音量やパン、ピッチベンドの設定が次の曲に残る問題を修正しました。

## en

Fixed a problem where volume, pan, and pitch bend from the previous song could carry over when switching songs.

## fr

Corrigé un problème qui pouvait conserver le volume, le panoramique et le pitch bend du morceau précédent après un changement de morceau.

## zh-Hans

修复了切换乐曲时，上一首乐曲的音量、声像或弯音设置可能延续到下一首的问题。

## zh-Hant

修正了切換樂曲時，上一首樂曲的音量、聲像或彎音設定可能延續到下一首的問題。
