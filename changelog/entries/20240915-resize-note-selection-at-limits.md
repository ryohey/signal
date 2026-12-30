---
id: 20240915-resize-note-selection-at-limits
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/d6aa1cc649b75afcffe4936f1a8b1c6dddf674e1
  - https://api.github.com/repos/ryohey/signal/deployments/1799763379/statuses
---

## ja

選択範囲の端をドラッグしてノートを短くするとき、短いノートが最小の長さに達しても、それ以外のノートを短くし続けられます。

## en

When resizing several notes together, you can keep adjusting the longer notes after a shorter note reaches its minimum length.

## fr

Quand vous redimensionnez plusieurs notes ensemble, vous pouvez continuer à modifier les plus longues lorsqu’une note plus courte a atteint sa durée minimale.

## zh-Hans

同时调整多个音符的长度时，即使较短的音符已到最小时值，仍可继续缩短较长的音符。

## zh-Hant

同時調整多個音符的長度時，即使較短的音符已達最短時值，仍可繼續縮短較長的音符。
