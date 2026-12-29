import { Point } from "@signal-app/geometry"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { useIsCompact } from "../../../hooks/useIsCompact"
import { usePlayer } from "../../../hooks/usePlayer"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { useScrollingDrag } from "../../../hooks/useScrollingDrag"
import { Selection } from "../entities/Selection"
import { useFindNote } from "../hooks/useFindNote"
import { useIsRhythmTrack } from "../hooks/useIsRhythmTrack"
import { useKeyScroll } from "../hooks/useKeyScroll"
import { useNoteCoordTransform } from "../hooks/useNoteCoordTransform"
import { usePianoRoll } from "../hooks/usePianoRoll"
import { usePianoRollEditor } from "../hooks/usePianoRollEditor"

const TOUCH_SLOP = 8

// 選択範囲外でクリックした場合は選択範囲をリセット
export const useCreateSelectionGesture = (): PointerDownHandler => {
  const { setSelection, setSelectedNoteIds } = usePianoRoll()
  const { transform, getLocal } = useNoteCoordTransform()
  const { quantizeRound } = useQuantizer()
  const { selection: _selection } = usePianoRoll()
  const pianoRollEditor = usePianoRollEditor()
  const { setPosition, getIsPlaying } = usePlayer()
  const { getScrollTop, setScrollTop } = useKeyScroll()
  const observeDrag = useScrollingDrag({
    insetBottom: 0,
    getScrollTop,
    setScrollTop,
  })
  const isCompact = useIsCompact()
  const isRhythmTrack = useIsRhythmTrack()
  const findNote = useFindNote()

  // On a phone, it is easier to tap a note than to drag around it
  const selectTappedNote = (local: Point) => {
    const note = isCompact ? findNote(local, TOUCH_SLOP) : undefined
    setSelection(
      // the circles of drums are not where their selection would be
      note === undefined || isRhythmTrack ? null : Selection.fromNote(note),
    )
    setSelectedNoteIds(note === undefined ? [] : [note.id])
  }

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
          selectTappedNote(local)
          return
        }

        // 選択範囲を確定して選択範囲内のノートを選択状態にする
        // Confirm the selection and select the notes in the selection state
        setSelectedNoteIds(pianoRollEditor.getNoteIdsInSelection(selection))
      },
    })
  }
}
