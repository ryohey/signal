import type { Rect } from "@signal-app/geometry"
import type { FC } from "react"
import { NoteRectangles } from "../../../piano-roll/components/canvas/legacy/NoteRectangles"
import { useVelocityColor } from "../../hooks/useVelocityColor"
import type { IVelocityData } from "./VelocityShader"

export const LegacyVelocityItems: FC<{
  rects: (Rect & IVelocityData)[]
  zIndex?: number
}> = ({ rects, zIndex = 0 }) => {
  const { strokeColor, activeColor, selectedColor } = useVelocityColor()

  return (
    <NoteRectangles
      strokeColor={strokeColor}
      rects={rects.map((rect) => ({
        ...rect,
        color: rect.isSelected ? selectedColor : activeColor,
      }))}
      zIndex={zIndex}
    />
  )
}
