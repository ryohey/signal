---
id: 20230520-preserve-timing-when-importing-midi
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/de51e8d2375bb9f88a4ee7fe9f0879ddda96395e
  - https://github.com/ryohey/signal/commit/c55a47c4bc82f39def388652c3999f6ce1c60c3f
  - https://api.github.com/repos/ryohey/signal/deployments/912840870/statuses
---

## ja

テンポや拍子の情報がノートと同じトラックに入っているMIDIファイルでも、タイミングを保って読み込めるようになりました。

## en

MIDI import now preserves timing when notes share a track with tempo or time signature events.

## fr

À l’importation d’un fichier MIDI, le placement des notes est désormais préservé lorsqu’elles partagent une piste avec des événements de tempo ou de signature rythmique.

## zh-Hans

即使 MIDI 文件把音符与速度或拍号事件放在同一轨道，导入时也能保留原有时序。

## zh-Hant

即使 MIDI 檔將音符與速度或拍號事件放在同一音軌，匯入時也能保留原本的時序。
