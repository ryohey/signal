---
id: 20200928-midi-import-timing
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/7ab6c34e27e1712e08e926ab3c2bc7958fc4de86
  - https://github.com/ryohey/signal/commit/6b31364d3dea4e2e7677c7fba95a02fd3f6c56ac
  - https://api.github.com/repos/ryohey/signal/deployments/273584617/statuses
---

## ja

四分音符あたりのティック数が480以外のMIDIファイルを開いたときも、再生や編集で元のタイミングが保たれます。

## en

MIDI files with a resolution other than 480 ticks per quarter note now keep their timing when you open, play, and edit them.

## fr

Les fichiers MIDI dont la résolution diffère de 480 ticks par noire conservent leur rythme à l’ouverture, à la lecture et à l’édition.

## zh-Hans

打开每四分音符脉冲数不是 480 的 MIDI 文件后，播放和编辑时会保留原有的时序。

## zh-Hant

開啟每個四分音符的脈衝數並非 480 的 MIDI 檔案後，播放及編輯時會保留原有的時序。
