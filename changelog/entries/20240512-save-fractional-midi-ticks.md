---
id: 20240512-save-fractional-midi-ticks
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/aae5ca612b59b9b131a1501fb1b9e475967f039d
  - https://api.github.com/repos/ryohey/signal/deployments/1507729012/statuses
---

## ja

MIDIファイルを保存するとき、ノートの始まりや終わりがティックの間にある場合は、最も近いティックに丸めます。

## en

When you save a MIDI file, note starts and ends that fall between ticks round to the nearest tick.

## fr

À l’enregistrement d’un fichier MIDI, le début et la fin des notes qui tombent entre deux ticks sont arrondis au tick le plus proche.

## zh-Hans

保存 MIDI 文件时，如果音符的起点或终点落在两个 MIDI 时钟刻度之间，会舍入到最近的刻度。

## zh-Hant

儲存 MIDI 檔案時，如果音符的起點或終點落在兩個 MIDI 時鐘刻度之間，會四捨五入至最近的刻度。
