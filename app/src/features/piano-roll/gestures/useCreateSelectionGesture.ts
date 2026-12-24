import { Point } from "@signal-app/geometry"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { observeDrag } from "../../../helpers/observeDrag"
import { usePlayer } from "../../../hooks/usePlayer"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { Selection } from "../entities/Selection"
import { useNoteCoordTransform } from "../hooks/useNoteCoordTransform"
import { usePianoRoll } from "../hooks/usePianoRoll"
import { usePianoRollEditor } from "../hooks/usePianoRollEditor"

// 選択範囲外でクリックした場合は選択範囲をリセット
export const useCreateSelectionGesture = (): PointerDownHandler => {
  const { setSelection, setSelectedNoteIds } = usePianoRoll()
  const { transform, getLocal } = useNoteCoordTransform()
  const { quantizeRound } = useQuantizer()
  const { selection: _selection } = usePianoRoll()
  const pianoRollEditor = usePianoRollEditor()
  const { setPosition, getIsPlaying } = usePlayer()

  return (e: PointerEvent) => {
    let selection = _selection

    const local = getLocal(e)
    const start = transform.getNotePointFractional(local)
    const startPos = local

    if (!getIsPlaying()) {
      setPosition(quantizeRound(start.tick))
    }

    selection = Selection.fromPoints(start, start)
    setSelection(selection)

    observeDrag(e, {
      onMouseMove: (_e, delta) => {
        const offsetPos = Point.add(startPos, delta)
        const end = transform.getNotePointFractional(offsetPos)
        selection = Selection.fromPoints(
          { ...start, tick: quantizeRound(start.tick) },
          { ...end, tick: quantizeRound(end.tick) },
        )
        setSelection(selection)
      },
      onMouseUp: () => {
        if (selection === null) {
          return
        }

        if (Selection.isEmpty(selection)) {
          setSelection(null)
          setSelectedNoteIds([])
          return
        }

        // 選択範囲を確定して選択範囲内のノートを選択状態にする
        // Confirm the selection and select the notes in the selection state
        setSelectedNoteIds(pianoRollEditor.getNoteIdsInSelection(selection))
      },
    })
  }
}
