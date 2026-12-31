---
id: 20261231-show-export-failure
type: fix
sources:
  - app/src/features/export/hooks/useExport.tsx
---

## ja

WAV や MP3 の書き出しがメモリ不足などで失敗したときに、何も表示されずに終わることがなくなり、メッセージで知らせるようになりました。

## en

When a WAV or MP3 export fails, for example because there isn't enough memory, a message now tells you instead of the export ending silently.

## fr

Lorsqu’un export WAV ou MP3 échoue, par exemple faute de mémoire, un message vous en informe désormais au lieu que l’export s’arrête sans rien afficher.

## zh-Hans

导出 WAV 或 MP3 失败时（例如内存不足），现在会显示提示，不再毫无反应地结束。

## zh-Hant

匯出 WAV 或 MP3 失敗時（例如記憶體不足），現在會顯示提示，不再毫無反應地結束。
