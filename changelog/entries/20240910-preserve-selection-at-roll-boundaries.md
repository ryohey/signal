---
id: 20240910-preserve-selection-at-roll-boundaries
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/1cadf7d19736ec080d2e666eb673b91affa6b16d
  - https://api.github.com/repos/ryohey/signal/deployments/1785437992/statuses
---

## ja

ピアノロールで、選んだノートが音域や曲の先頭を越える位置までドラッグしても、ノート同士の間隔は保たれます。曲の先頭より前に貼り付けられそうなノートは、先頭に配置されます。

## en

Dragging selected notes against the pitch limits or the start of the song preserves their spacing. Notes pasted before the start are placed at the start instead.

## fr

Les écarts entre les notes sélectionnées restent les mêmes lorsque vous les faites glisser jusqu’aux limites du clavier ou au début du morceau. Les notes qui seraient collées avant le début sont placées au début du morceau.

## zh-Hans

在钢琴卷中，将选中的音符拖到音域边界或乐曲开头时，音符之间的间隔会保留。原本会粘贴到乐曲开头之前的音符会放在乐曲开头。

## zh-Hant

在鋼琴卷軸中，將選取的音符拖曳到音域邊界或樂曲開頭時，音符之間的間隔會保留。原本會貼在樂曲開頭之前的音符會放在樂曲開頭。
