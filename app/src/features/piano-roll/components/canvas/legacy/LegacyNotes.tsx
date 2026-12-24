import type { FC } from "react"
import { colorToVec4 } from "../../../../../gl/color"
import { useSettings } from "../../../../setting/hooks/useSettings"
import { useIsRhythmTrack } from "../../../hooks/useIsRhythmTrack"
import { useNoteColor } from "../../../hooks/useNoteColor"
import type { PianoNoteItem } from "../../../hooks/useNotes"
import { NoteLabels } from "../NoteLabels"
import { NoteCircles } from "./NoteCircles"
import { NoteRectangles } from "./NoteRectangles"

export const LegacyNotes: FC<{ zIndex: number; notes: PianoNoteItem[] }> = ({
  zIndex,
  notes,
}) => {
  const isRhythmTrack = useIsRhythmTrack()
  const { borderColor, selectedColor, baseColor, backgroundColor } =
    useNoteColor()
  const { showNoteLabels } = useSettings()

  const colorize = (item: PianoNoteItem) => ({
    ...item,
    color: item.isSelected
      ? selectedColor
      : colorToVec4(baseColor.mix(backgroundColor, 1 - item.velocity / 127)),
  })

  if (isRhythmTrack) {
    return (
      <NoteCircles
        strokeColor={borderColor}
        rects={notes.map(colorize)}
        zIndex={zIndex}
      />
    )
  }

  return (
    <>
      <NoteRectangles
        strokeColor={borderColor}
        rects={notes.map(colorize)}
        zIndex={zIndex + 0.1}
      />
      {showNoteLabels && <NoteLabels rects={notes} zIndex={zIndex + 0.2} />}
    </>
  )
}
