# 機能の地図

signal で何ができるかを、変わりにくいものから順に4層で書き留めた場所です。版を作り直しても上の層は残り、下の層ほど直しが必要になります。

| 層 | 内容 | 置き場所 | 変えるのは |
| --- | --- | --- | --- |
| 1 | 機能の索引 | この README | 機能が増えたとき、なくなったとき |
| 2 | 機能の説明 | `<ID>/feature.md` | 振る舞いを変えると決めたとき |
| 3 | 操作ログ | `<ID>/<名前>.jsonl` | 操作の手順が変わったとき |
| 4 | 高速テスト | `<ID>/*.test.ts` | 内部の作りが変わったとき |

## 索引

ID はフォルダの場所を兼ねます。一度付けた ID は変えません。

| ID | 機能 | 場所 |
| --- | --- | --- |
| [`piano-roll/move-note`](piano-roll/move-note/feature.md) | 音符を動かす | ピアノロール |
| [`arrange/move-selection`](arrange/move-selection/feature.md) | 選択範囲を動かす | アレンジ |
| [`tempo/change-tempo`](tempo/change-tempo/feature.md) | テンポを変える | テンポ画面、再生バー |

## 使い方

```sh
pnpm install
pnpm --dir packages/feature-replay exec playwright install chromium   # 初回だけ
git fetch origin
pnpm replay build main                # 基準の版
pnpm replay build remove-root-store   # 比べる版
pnpm replay check                     # 全部の操作ログを両方の版で再生して比べる
pnpm replay status                    # 結果を status.md に書き出す
```

ほかの版は `pnpm replay build <名前> --ref <ブランチやタグ>` で加えられます。高速テストは `pnpm --dir feature-map test` で、ブラウザなしで動きます。

操作ログの書き方は [vocabulary.md](vocabulary.md)、仕組みは [packages/feature-replay](../packages/feature-replay/README.md) にあります。

## 決まりごと

- 説明の「守ること」には `[観察]` か `[確定]` を付けます。`[観察]` は AI が基準の版で見た動き、`[確定]` は人が「これが正しい」と認めた動きです。`[確定]` を付けられるのは人だけです。
- 「行き方」に書いた入口には、操作ログを1本以上対応させます。まだないものは `[未記録: 理由]` と書きます。
- 操作ログには画面の座標や CSS セレクタを書きません。
- 版の間で違っていてよい動きは、機能のフォルダの `differences.md` に理由と一緒に書きます。

これらのうち形式で判定できるものは `pnpm replay lint` が確かめます。
