---
id: 20240218-midi-channel-limit-on-new-tracks
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/90668eed1b39d55a70efe84dd68f882fa0f15e8e
  - https://api.github.com/repos/ryohey/signal/deployments/1335977630/statuses
---

## ja

トラックを追加したときに、MIDIで使える16チャンネルの範囲を超える番号が割り当てられる問題を修正しました。

## en

Fixed new tracks being assigned channel numbers beyond the 16 available MIDI channels.

## fr

Corrigé un problème qui attribuait parfois aux nouvelles pistes un numéro au-delà des 16 canaux MIDI disponibles.

## zh-Hans

修复了新增轨道时可能被分配到超出 16 个 MIDI 通道范围的通道号的问题。

## zh-Hant

修正了新增音軌時可能被指派超出 16 個 MIDI 通道範圍的通道編號的問題。
