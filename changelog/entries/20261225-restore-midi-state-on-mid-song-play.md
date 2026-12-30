---
id: 20261225-restore-midi-state-on-mid-song-play
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/2716336e6d68606f551871dfea91557124f4373f
  - https://github.com/ryohey/signal/commit/0cda48eb15daebb78c27352bf92eba3da7265800
  - https://github.com/ryohey/signal/commit/ef3319d179261243a9341e43dd28b57e862f166b
  - https://api.github.com/repos/ryohey/signal/deployments/8844317700/statuses
---

## ja

曲の途中から再生したとき、その位置までの音量やピッチベンドなどが反映されるようになりました。

## en

Starting playback partway through a song now restores the volume, pitch bend and other settings in effect at that position.

## fr

Quand vous lancez la lecture en cours de morceau, le volume, le pitch bend et les autres réglages en vigueur à cet endroit sont rétablis.

## zh-Hans

从曲目中途开始播放时，现在会恢复该位置生效的音量、弯音控制等设置。

## zh-Hant

從曲目中途開始播放時，現在會恢復該位置生效的音量、滑音控制等設定。
