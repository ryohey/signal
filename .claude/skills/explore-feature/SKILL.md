---
name: explore-feature
description: feature-map の1機能を実際のアプリで操作して調べ、説明と操作ログを書く。「<ID> を探索して」と頼まれたとき、索引に載っているがまだ調べていない機能を埋めるときに使う。
argument-hint: <領域>/<機能>
context: fork
model: sonnet
allowed-tools: Read, Glob, Grep, Bash(pnpm replay *)
---

# 1機能を探索する

対象の機能 ID: `$ARGUMENTS`

アプリを操作し、見た動きだけを `feature-map/$ARGUMENTS/` に書き残します。良し悪しは判断しません。

## 始める前に読むもの

1. `feature-map/README.md`。対象の ID が索引にあることを確かめる。なければ何も書かずに報告して終わる
2. `feature-map/vocabulary.md`。操作ログに使える言葉はここにあるものだけ
3. `feature-map/piano-roll/move-note/feature.md`。書き方の見本
4. `feature-map/songs/` の曲。合うものがなければ新しい曲を足してよい。今ある曲は書き換えない

アプリのソースコードは、入口（ボタンやショートカット）を探すときにだけ読みます。動きはコードから推測せず、必ず操作して確かめます。

## 手順

1. `pnpm replay targets` で main があるか見る。なければ `pnpm replay build main`
2. この機能への入口を全部書き出す
3. 入口ごとに、次に守るべき動きごとに、操作ログを1本作る
   ```sh
   pnpm replay do <ID>/<ログ名> '{"do":"open","song":"one-track"}' '{"do":"…"}'
   pnpm replay see <ID>/<ログ名> song.notes --track piano
   pnpm replay save <ID>/<ログ名>
   ```
   - `do` は操作のたびに曲の変化を表示する。思った変化でなければ `pnpm replay undo <ID>/<ログ名>` で1行戻す
   - 画面の様子が知りたいときは `pnpm replay look <ID>/<ログ名>` が画像の場所を返すので、それを Read で見る
   - `see` の値は手で書かない。コマンドがその時点の曲から書く
   - 続けて操作するログでは、操作のたびに間へ `see` を挟む。元に戻すを含むログでは特に、前の操作が確かめられなくなる
   - `save` は保存したうえで「nothing fails without line N」と知らせることがある。その操作は確かめられていない。`pnpm replay edit <ID>/<ログ名>` で開き直し、間に `see` を足すか、違いが出る操作に変える。道具の持ち替えのように、違いが出ないと分かっている行はそのままでよい
4. `feature.md` を書く。見出しは `## できること` `## 行き方` `## 守ること` `## 落とし穴` の4つ
   - 「守ること」の印は `[観察]` だけを使う。`[確定]` は人が付ける
   - 座標、コードの名前、CSS を書かない。この機能を知らない人に通じる言葉で書く
   - バグかもしれない動きは直さず、「[観察] 要確認: …」と書く
5. `pnpm replay lint` と `pnpm replay check <ID> --target main` を通す
6. `pnpm replay check <ID>` でほかの版とも比べる。違いが出たらログは変えずに残し、報告に挙げる。`differences.md` は書かない

## 調べる動きの目安

元に戻すとやり直す。複数を選んだとき。曲の先頭や最後のトラックなど、端に着いたとき。区切りにそろうかどうか。関係のないものが変わらないこと。

## 守ること

- 書いてよいのは `feature-map/<ID>/` の中と、`feature-map/songs/` の新しい曲だけ。索引、語彙、`packages/`、アプリは変えない
- 語彙にない操作が要るときは、別の操作で代用しない。「行き方」に `[未記録: 理由]` と書き、報告に「語彙不足」として挙げる
- `pnpm replay do` の実行は全部で60回まで。main での `save` か `check` が同じログで2回続けて失敗したら、そのログはやめて報告する
- コミットしない

## 報告

最後に次の4つだけを返します。

- 作ったログの名前と、それぞれ何を確かめたか
- 要確認の動きと、ほかの版で違った動き
- 語彙不足（どんな言葉があれば書けるか）
- あきらめたログと、その理由
