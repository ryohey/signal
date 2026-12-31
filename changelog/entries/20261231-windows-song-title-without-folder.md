---
id: 20261231-windows-song-title-without-folder
type: fix
platforms: [windows]
sources: [app/src/actions/songFromFile.test.ts, app/src/helpers/path.ts]
---

## ja

曲名のないMIDIファイルを開いたとき、フォルダーの場所まで曲名に入る問題を修正しました。曲名はファイル名になります。

## en

Opening a MIDI file without a title no longer puts its folder path in the song title. The title is now the file name.

## fr

À l’ouverture d’un fichier MIDI sans titre, le chemin du dossier n’apparaît plus dans le titre du morceau. Le titre est désormais le nom du fichier.

## zh-Hans

修复了打开没有曲名的 MIDI 文件时，文件夹路径被写入曲名的问题。现在曲名为文件名。

## zh-Hant

修正了開啟沒有曲名的 MIDI 檔案時，資料夾路徑被寫入曲名的問題。現在曲名為檔案名稱。
