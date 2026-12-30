---
id: 20261224-cloud-midi-export-keeps-unsaved-edits
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/5fca56c33b3ee1cce5dc1996ef687f6fd60f52f4
  - https://api.github.com/repos/ryohey/signal/deployments/8823947055/statuses
---

## ja

クラウドの曲をMIDIファイルに書き出した後も、クラウドに保存していない編集が未保存として扱われるようになりました。

## en

Exporting a cloud song as MIDI now keeps edits marked as unsaved until you save them to the cloud.

## fr

Exporter un morceau du cloud en MIDI laisse désormais les modifications en attente d’enregistrement dans le cloud.

## zh-Hans

将云端曲目导出为 MIDI 后，尚未保存到云端的修改仍会标记为未保存。

## zh-Hant

將雲端曲目匯出為 MIDI 後，尚未儲存到雲端的變更仍會標記為未儲存。
