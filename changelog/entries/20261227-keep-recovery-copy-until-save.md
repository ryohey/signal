---
id: 20261227-keep-recovery-copy-until-save
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/ca0bc3505c399496551a3da082c3e589917bacaa
  - https://api.github.com/repos/ryohey/signal/deployments/8871777647/statuses
---

## ja

保存先の選択をキャンセルしたり、MIDIファイルの保存に失敗したりしても、編集中の曲の復元用データが残ります。

## en

Canceling the save dialog or a failed MIDI file save now leaves the current song’s recovery copy available.

## fr

La copie de récupération du morceau reste disponible si vous annulez la boîte de dialogue d’enregistrement ou si l’enregistrement du MIDI échoue.

## zh-Hans

取消选择保存位置或保存 MIDI 文件失败时，当前歌曲的恢复副本仍会保留。

## zh-Hant

取消選擇儲存位置或儲存 MIDI 檔案失敗時，目前樂曲的復原副本仍會保留。
