---
id: 20211106-bar-quantization-alignment
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/1b5be0d78b7a10ea6405e883c6ee0f22460129a8
  - https://api.github.com/repos/ryohey/signal/deployments/450432344/statuses
---

## ja

クオンタイズの基準を小節の先頭に合わせ、1小節単位を選んだときに位置がずれる問題を修正しました。

## en

Quantization now uses the start of the measure as its reference, fixing misplaced positions at the one-bar setting.

## fr

La quantification prend désormais le début de la mesure comme repère, ce qui corrige le décalage avec le réglage à la mesure.

## zh-Hans

量化现在以小节起点为基准，修复了以一小节为单位量化时的位置偏移。

## zh-Hant

量化現在以小節起點為基準，修正以一小節為單位量化時的位置偏移。
