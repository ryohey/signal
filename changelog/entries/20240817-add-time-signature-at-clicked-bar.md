---
id: 20240817-add-time-signature-at-clicked-bar
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/b77361ee7de6619a35e2d6dca979cfefd1cb265b
  - https://github.com/ryohey/signal/commit/50f81c747de46c3c0a2afeb38d10123940e00086
  - https://api.github.com/repos/ryohey/signal/deployments/1729010590/statuses
---

## ja

拍子を追加すると、クリックした小節の先頭に入ります。先頭の小節に拍子の指定がないMIDIファイルにも追加できます。

## en

A new time signature goes at the start of the bar you click. You can also add one to the first bar of a MIDI file that has no time signature there.

## fr

Une nouvelle indication de mesure s’insère au début de la mesure sur laquelle vous cliquez. Vous pouvez aussi en ajouter une à la première mesure d’un fichier MIDI qui n’en contient pas à cet endroit.

## zh-Hans

添加拍号时，它会插入所点击小节的开头。MIDI 文件的第一小节没有拍号时，也可以新增。

## zh-Hant

新增拍號時，會插入點選小節的開頭。MIDI 檔案的第一小節沒有拍號時，也可以新增。
