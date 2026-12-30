---
id: 20261224-open-midi-without-playable-tracks
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/8e6f70354819d06a38a9b28364f49bc5ed736c49
  - https://api.github.com/repos/ryohey/signal/deployments/8821747582/statuses
---

## ja

テンポなどの情報だけを含むMIDIファイルを開くと、編集できる空のトラックが追加されます。

## en

Opening a MIDI file that contains only tempo or other conductor data now creates an empty track you can edit.

## fr

L’ouverture d’un fichier MIDI qui contient uniquement des données de tempo ou d’autres données globales crée désormais une piste vide modifiable.

## zh-Hans

打开仅包含速度等全局数据的 MIDI 文件时，现在会添加一条可编辑的空轨道。

## zh-Hant

開啟僅包含速度等全域資料的 MIDI 檔時，現在會新增一條可編輯的空音軌。
