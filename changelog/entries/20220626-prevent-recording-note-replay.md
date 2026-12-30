---
id: 20220626-prevent-recording-note-replay
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/791573152d63cd72928e4273ea2de304cf806b4d
  - https://api.github.com/repos/ryohey/signal/deployments/591214085/statuses
---

## ja

MIDI録音中に弾いたばかりのノートが、再生でも重ねて鳴る問題を修正しました。

## en

Fixed an issue where playback could retrigger notes as you recorded them from a MIDI device.

## fr

Un problème qui pouvait rejouer les notes pendant leur enregistrement depuis un appareil MIDI a été corrigé.

## zh-Hans

修复了用 MIDI 设备录音时，刚弹下的音符可能被播放器重复触发的问题。

## zh-Hant

修正了使用 MIDI 裝置錄音時，剛彈下的音符可能被播放功能重複觸發的問題。
