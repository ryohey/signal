---
id: 20261229-recover-editor-after-graphics-loss
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/75d4ea470a5760a70de08f990180ab4f3849998e
  - https://api.github.com/repos/ryohey/signal/deployments/8932312471/statuses
---

## ja

ブラウザーが一時的に描画機能を失ってもエディター全体が消えず、ブラウザー側で復旧すると編集画面も再表示されます。

## en

The editor stays open if the browser temporarily loses its graphics context. Editing views redraw when the browser restores it.

## fr

L’éditeur reste ouvert si le navigateur perd temporairement son contexte graphique. Les vues d’édition se redessinent dès son rétablissement.

## zh-Hans

浏览器暂时丢失图形上下文时，编辑器会保持打开。浏览器恢复图形上下文后，编辑视图会重新绘制。

## zh-Hant

瀏覽器暫時失去圖形環境時，編輯器會保持開啟。瀏覽器恢復圖形環境後，編輯檢視會重新繪製。
