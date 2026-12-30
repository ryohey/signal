---
id: 20210728-drag-note-selection-within-grid
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/3e601a5ad42dd58c4dd72037e1ba2a0e82bfd8f1
  - https://api.github.com/repos/ryohey/signal/deployments/398837255/statuses
---

## ja

ピアノロールで選択したノートをドラッグしても、曲の先頭より前や鍵盤の音域外に移動しないようにしました。

## en

Dragging a selection in the piano roll now keeps notes within the keyboard’s pitch range and at or after the start of the song.

## fr

Dans le piano roll, déplacer une sélection maintient les notes dans la tessiture du clavier et à partir du début du morceau.

## zh-Hans

在钢琴卷中拖动一组音符时，音符不会移到歌曲开头之前或键盘音域之外。

## zh-Hant

在鋼琴卷軸中拖曳一組音符時，音符不會移到樂曲開頭之前或鍵盤音域之外。
