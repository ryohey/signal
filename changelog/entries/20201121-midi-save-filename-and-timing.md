---
id: 20201121-midi-save-filename-and-timing
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/29859c9f0cbc23282dac52b4414c678a12b4185b
  - https://api.github.com/repos/ryohey/signal/deployments/293093861/statuses
---

## ja

読み込んだMIDIファイルを保存すると、元のファイル名と四分音符あたりのティック数が引き継がれます。

## en

Saving an imported MIDI file preserves its original filename and its timing resolution in ticks per quarter note.

## fr

L’enregistrement d’un fichier MIDI importé conserve son nom d’origine et sa résolution en ticks par noire.

## zh-Hans

保存导入的 MIDI 文件时，会保留原始文件名和每四分音符的脉冲数。

## zh-Hant

儲存匯入的 MIDI 檔案時，會保留原始檔名和每個四分音符的脈衝數。
