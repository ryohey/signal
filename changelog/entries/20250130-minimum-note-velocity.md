---
id: 20250130-minimum-note-velocity
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/1048913b35e3e810750024866167e597632431c8
  - https://api.github.com/repos/ryohey/signal/deployments/2159630312/statuses
---

## ja

ベロシティを下げたときに、ノートを鳴らせなくなる値の0まで下がらないようにしました。

## en

Lowering a note’s velocity now stops at 1 so the note can still sound.

## fr

La vélocité d’une note ne peut plus descendre en dessous de 1, ce qui lui permet de rester audible.

## zh-Hans

音符力度最低可调到 1，避免因力度降为 0 而无法发声。

## zh-Hant

音符力度最低可調到 1，避免因力度降為 0 而無法發聲。
