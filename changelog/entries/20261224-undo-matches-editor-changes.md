---
id: 20261224-undo-matches-editor-changes
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/811eae873175d9685a4df1308053e8e512850f34
  - https://api.github.com/repos/ryohey/signal/deployments/8819499151/statuses
---

## ja

拍子の削除、トラックの色変更、イベント一覧での編集や削除を元に戻せるようになりました。値が変わらなかった操作は、取り消し履歴に残りません。

## en

Undo now covers deleting time signatures, changing track colors, and editing or deleting list events. Actions that leave values unchanged add no undo step.

## fr

Vous pouvez désormais annuler la suppression d’une indication de mesure, le changement de couleur d’une piste ainsi que la modification ou la suppression d’événements dans la liste. Une action qui ne change aucune valeur n’ajoute pas d’étape à l’historique.

## zh-Hans

现在可以撤销删除拍号、改变轨道颜色以及在事件列表中进行的编辑或删除。未改变数值的操作不会留下撤销记录。

## zh-Hant

現在可以復原刪除拍號、變更音軌顏色，以及在事件清單中進行的編輯或刪除。未變更數值的操作不會留下復原記錄。
