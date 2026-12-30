---
id: 20261228-built-in-soundfont-download-fallback
type: fix
platforms: [web]
backfill: true
sources:
  - https://github.com/ryohey/signal/commit/b190e4239516c09d48e10f51ce75874a92385306
  - https://api.github.com/repos/ryohey/signal/deployments/8903883890/statuses
---

## ja

内蔵音源を最初の配信元から読み込めないときは、別の配信元から読み込みを試みます。

## en

If a built-in SoundFont cannot load from the first server, signal tries another source.

## fr

Si une SoundFont intégrée ne se charge pas depuis le premier serveur, signal essaie une autre source.

## zh-Hans

如果第一个服务器无法加载内置 SoundFont，signal 会尝试其他来源。

## zh-Hant

如果第一個伺服器無法載入內建 SoundFont，signal 會嘗試其他來源。
