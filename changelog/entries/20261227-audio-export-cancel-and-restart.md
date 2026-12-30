---
id: 20261227-audio-export-cancel-and-restart
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/89076f43f25eda3e375dfe515e531f05b254ffe8
  - https://api.github.com/repos/ryohey/signal/deployments/8872108740/statuses
---

## ja

オーディオ書き出しをキャンセルしてすぐにやり直しても、中止した書き出しの進捗が混ざったり、古いファイルがダウンロードされたりしなくなりました。

## en

If you cancel an audio export and start another, the progress dialog and download now belong to the new export.

## fr

Si vous annulez un export audio puis en lancez un autre, la progression affichée et le fichier téléchargé correspondent désormais au nouvel export.

## zh-Hans

取消一次音频导出后立即重新导出时，进度和下载的文件现在都会对应新一次导出。

## zh-Hant

取消一次音訊匯出後立即重新匯出時，進度與下載的檔案現在都會對應新一次匯出。
