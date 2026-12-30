---
id: 20261230-keep-edits-during-file-save
type: fix
platforms: [mac, windows]
sources: ["#734", app/src/hooks/useElectronSongFile.test.ts]
---

## ja

MIDIファイルの保存中に加えた変更が、保存済みとして扱われる問題を修正しました。

## en

Edits made while a MIDI file is being saved now stay marked as unsaved.

## fr

Les modifications apportées pendant l’enregistrement d’un fichier MIDI restent signalées comme non enregistrées.

## zh-Hans

保存 MIDI 文件期间所做的修改会保留为未保存状态。

## zh-Hant

儲存 MIDI 檔案期間所做的修改會保留為未儲存狀態。
