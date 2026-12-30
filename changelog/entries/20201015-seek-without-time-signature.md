---
id: 20201015-seek-without-time-signature
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/1fd0750f102800289c6721bed47e1ceb405c2026
  - https://api.github.com/repos/ryohey/signal/deployments/279593271/statuses
---

## ja

拍子の情報が入っていないMIDIファイルでも、早戻しと早送りを使えます。

## en

Rewind and fast-forward now work in MIDI files without a time signature event.

## fr

Le retour et l’avance rapides fonctionnent désormais aussi dans les fichiers MIDI dépourvus d’indication de mesure.

## zh-Hans

没有拍号事件的 MIDI 文件现在也可以快退和快进。

## zh-Hant

沒有拍號事件的 MIDI 檔案現在也可以快退和快進。
