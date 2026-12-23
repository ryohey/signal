import { useTheme } from "@emotion/react"
import { Rectangles } from "@ryohey/webgl-react"
import Color from "color"
import type { FC } from "react"
import { colorToVec4 } from "../../../../gl/color"
import { useArrangeNotes } from "../../hooks/useArrangeNotes"

export const Notes: FC<{ zIndex: number }> = ({ zIndex }) => {
  const tracks = useArrangeNotes()
  const theme = useTheme()
  const defaultColor = colorToVec4(Color(theme.themeColor))

  return (
    <>
      {tracks.map(({ trackId, color, rects }) => (
        <Rectangles
          key={trackId}
          rects={rects}
          color={color ?? defaultColor}
          zIndex={zIndex}
        />
      ))}
    </>
  )
}
