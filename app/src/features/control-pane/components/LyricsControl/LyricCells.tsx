import type { LyricItem } from "@signal-app/lyrics-editor"
import { type FC, useState } from "react"
import { useHistory } from "../../../../hooks/useHistory"
import { useTickScroll } from "../../../../hooks/useTickScroll"
import { usePianoRoll } from "../../../piano-roll/hooks/usePianoRoll"
import { isLyricVisible, layoutLyric } from "../../entities/lyricLayout"
import { useLyricItems } from "../../hooks/useLyricItems"
import { useLyricsEditor } from "../../hooks/useLyricsEditor"
import { LyricCell } from "./LyricCell"
import { LyricInput } from "./LyricInput"

// Does not scroll by itself when the text cursor gets out of it, unlike with
// `overflow: hidden`

export const LyricCells: FC<{ width: number; height: number }> = ({
  width,
  height,
}) => {
  const items = useLyricItems()
  const lyricsEditor = useLyricsEditor()
  const { transform, scrollLeft, scrollToShowTick } = useTickScroll()
  const { setSelectedNoteIds } = usePianoRoll()
  const { pushHistory } = useHistory()
  const [editingKey, setEditingKey] = useState<string | null>(null)

  const edit = (item: LyricItem) => {
    setEditingKey(item.key)
    // shows which note the text is for
    setSelectedNoteIds(item.noteId === undefined ? [] : [item.noteId])
    scrollToShowTick(item.tick)
  }

  const commit = (item: LyricItem, text: string) => {
    if (text !== item.text) {
      pushHistory()
      lyricsEditor.setText(item, text)
    }
  }

  const close = (item: LyricItem) =>
    // another one may be open already
    setEditingKey((key) => (key === item.key ? null : key))

  const layouts = items.map((item) => layoutLyric(item, transform))
  const editingIndex = items.findIndex((item) => item.key === editingKey)
  const editing = layouts[editingIndex]

  const move = (delta: number) => {
    const next = items[editingIndex + delta]
    if (next === undefined) {
      return false
    }
    edit(next)
    return true
  }

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        overflow: "clip",
        width,
        height,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 0,
          height: "100%",
          left: -scrollLeft,
        }}
      >
        {layouts
          .filter((layout) => isLyricVisible(layout, scrollLeft, width))
          .map(({ item, x, width }) => (
            <LyricCell
              key={item.key}
              item={item}
              x={x}
              width={width}
              onClick={edit}
            />
          ))}
        {editing !== undefined && (
          <LyricInput
            key={editing.item.key}
            initialText={editing.item.text}
            x={editing.x}
            width={editing.width}
            onCommit={(text) => commit(editing.item, text)}
            onMove={move}
            onClose={() => close(editing.item)}
          />
        )}
      </div>
    </div>
  )
}
