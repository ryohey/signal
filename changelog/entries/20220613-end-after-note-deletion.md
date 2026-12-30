---
id: 20220613-end-after-note-deletion
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/cdb0e3b5fbe2bd1fa2d85a357d2ff310d1cf0409
  - https://api.github.com/repos/ryohey/signal/deployments/581961700/statuses
---

## ja

曲の末尾のノートを消したとき、再生が消したノートの位置まで続いてしまう問題を修正しました。

## en

Deleting notes at the end of a song now updates where playback ends.

## fr

Supprimer des notes à la fin d’un morceau met désormais à jour le point de fin de lecture.

## zh-Hans

删除曲尾的音符后，播放结束位置会随之更新。

## zh-Hant

刪除曲尾的音符後，播放的結束位置會隨之更新。
