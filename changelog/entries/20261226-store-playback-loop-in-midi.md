---
id: 20261226-store-playback-loop-in-midi
type: improvement
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/beea8e62f934f2b1a14a42e3ac089a53a8d49f63
  - https://api.github.com/repos/ryohey/signal/deployments/8861253978/statuses
---

## ja

MIDIファイルを保存すると、ループ範囲も保存されます。開き直したときは範囲を引き継ぎ、ループ再生はオフから始まります。

## en

Saving a MIDI file now keeps its loop range. Reopening the file restores the range with loop playback switched off.

## fr

L’enregistrement d’un fichier MIDI conserve désormais sa plage de boucle. Elle est rétablie à la réouverture, avec la lecture en boucle désactivée.

## zh-Hans

保存 MIDI 文件时，现在也会保存循环范围。重新打开文件后会恢复该范围，循环播放默认关闭。

## zh-Hant

儲存 MIDI 檔時，現在也會儲存循環範圍。重新開啟檔案時會恢復該範圍，循環播放預設關閉。
