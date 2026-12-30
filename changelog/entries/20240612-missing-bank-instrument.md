---
id: 20240612-missing-bank-instrument
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/2beba368157f12d4bb6943a1c1505b79a1fccb00
  - https://api.github.com/repos/ryohey/signal/deployments/1577618927/statuses
  - https://github.com/ryohey/signal/pull/370
  - https://github.com/ryohey/signal/issues/368
---

## ja

MIDIファイルで指定したバンクに音色がないときは、バンク0の同じ番号の音色で再生します。

## en

When a MIDI file calls for an instrument missing from the selected bank, playback uses the same program number in bank 0.

## fr

Si l’instrument demandé par un fichier MIDI est absent de la banque choisie, la lecture utilise le même numéro de programme dans la banque 0.

## zh-Hans

如果 MIDI 文件指定的音色库缺少所需音色，会用 0 号音色库中相同编号的音色播放。

## zh-Hant

如果 MIDI 檔案指定的音色庫缺少所需音色，會改用 0 號音色庫中相同編號的音色播放。
