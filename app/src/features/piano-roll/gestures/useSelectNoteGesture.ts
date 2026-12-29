import { Point } from "@signal-app/geometry"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { usePlayer } from "../../../hooks/usePlayer"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { useScrollingDrag } from "../../../hooks/useScrollingDrag"
import { Selection } from "../entities/Selection"
import { useKeyScroll } from "../hooks/useKeyScroll"
import { useNoteCoordTransform } from "../hooks/useNoteCoordTransform"
import { usePianoRoll } from "../hooks/usePianoRoll"
import { usePianoRollEditor } from "../hooks/usePianoRollEditor"

export const useSelectNoteGesture = (): PointerDownHandler => {
  const { setSelection, setSelectedNoteIds } = usePianoRoll()
  const { transform, getLocal } = useNoteCoordTransform()
  const { quantizeRound } = useQuantizer()
  const pianoRollEditor = usePianoRollEditor()
  const { setPosition, getIsPlaying } = usePlayer()
  const { getScrollTop, setScrollTop } = useKeyScroll()
  const observeDrag = useScrollingDrag({
    insetBottom: 0,
    getScrollTop,
    setScrollTop,
  })

  return (e) => {
    const local = getLocal(e)
    const start = transform.getNotePoint(local)
    const startPos = local

    if (!getIsPlaying()) {
      setPosition(quantizeRound(start.tick))
    }

    let selection: Selection | null = Selection.fromPoints(start, start)
    setSelection(selection)

    observeDrag(e, {
      onMouseMove: (_e, delta) => {
        const offsetPos = Point.add(startPos, delta)
        const end = transform.getNotePoint(offsetPos)
        selection = Selection.fromPoints(start, end)
        setSelection(selection)
      },

      onMouseUp: () => {
        if (selection === null) {
          return
        }

        // 選択範囲を確定して選択範囲内のノートを選択状態にする
        // Confirm the selection and select the notes in the selection state
        setSelectedNoteIds(pianoRollEditor.getNoteIdsInSelection(selection))

        setSelection(null)
      },
    })
  }
}
