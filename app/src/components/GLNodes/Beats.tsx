import { useTheme } from "@emotion/react"
import { Rectangles } from "@ryohey/webgl-react"
import Color from "color"
import { partition } from "lodash-es"
import type { FC } from "react"
import { colorToVec4 } from "../../gl/color"

export interface BeatsProps {
  height: number
  beats: { x: number; beat: number }[]
  zIndex: number
}

export const Beats: FC<BeatsProps> = ({ height, beats, zIndex }) => {
  "use memo"
  const theme = useTheme()

  const [highlightedBeats, nonHighlightedBeats] = partition(
    beats,
    (b) => b.beat === 0,
  )

  const line = ({ x }: { x: number }) => ({ x, y: 0, width: 1, height })

  const color = colorToVec4(Color(theme.editorSecondaryGridColor))
  const highlightedColor = colorToVec4(Color(theme.editorGridColor))

  return (
    <>
      <Rectangles
        pixelSnap
        rects={nonHighlightedBeats.map(line)}
        color={color}
        zIndex={zIndex}
      />
      <Rectangles
        pixelSnap
        rects={highlightedBeats.map(line)}
        color={highlightedColor}
        zIndex={zIndex + 0.1}
      />
    </>
  )
}
