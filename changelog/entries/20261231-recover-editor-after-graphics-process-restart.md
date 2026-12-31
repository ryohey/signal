---
id: 20261231-recover-editor-after-graphics-process-restart
type: fix
sources:
  - https://github.com/ryohey/webgl-react/pull/19
  - app/src/components/DrawCanvas.tsx
---

## ja

曲を開いたりトラックを切り替えたりしている最中に描画処理が停止しても、画面全体が真っ白にならなくなりました。復旧後は、鍵盤と小節番号も再表示されます。

## en

The editor no longer goes blank if graphics processing stops while you open a song or switch tracks. The piano keys and bar numbers also reappear once it recovers.

## fr

L’éditeur ne devient plus entièrement blanc si le traitement graphique s’arrête pendant l’ouverture d’un morceau ou un changement de piste. Les touches du piano et les numéros de mesure réapparaissent aussi après le rétablissement.

## zh-Hans

打开歌曲或切换音轨时，即使图形处理中断，编辑器也不会再变成一片空白。恢复后，琴键和小节编号也会重新显示。

## zh-Hant

開啟歌曲或切換音軌時，即使圖形處理中斷，編輯器也不會再變成一片空白。恢復後，琴鍵和小節編號也會重新顯示。
