import { useTheme } from "@emotion/react"
import { GLFallback } from "@ryohey/webgl-react"
import Color from "color"
import { partition } from "lodash"
import { type FC, useMemo } from "react"
import { colorToVec4 } from "../../gl/color"
import { LegacyBeats } from "./legacy/LegacyBeats"
import { VerticalLines } from "./VerticalLines"

export interface BeatsProps {
  height: number
  beats: { x: number; beat: number }[]
  zIndex: number
}

export const Beats = (props: BeatsProps) => {
  "use memo"
  return <GLFallback component={_Beats} fallback={LegacyBeats} {...props} />
}

const _Beats: FC<BeatsProps> = ({ height, beats, zIndex }) => {
  "use memo"
  const theme = useTheme()

  const [highlightedBeats, nonHighlightedBeats] = partition(
    beats,
    (b) => b.beat === 0,
  )

  const lines = nonHighlightedBeats.map((b) => b.x)
  const highlightedLines = highlightedBeats.map((b) => b.x)

  const color = useMemo(
    () => colorToVec4(Color(theme.editorSecondaryGridColor)),
    [theme],
  )
  const highlightedColor = useMemo(
    () => colorToVec4(Color(theme.editorGridColor)),
    [theme],
  )

  return (
    <>
      <VerticalLines
        xArray={lines}
        color={color}
        height={height}
        lineWidth={1}
        zIndex={zIndex}
      />
      <VerticalLines
        xArray={highlightedLines}
        color={highlightedColor}
        height={height}
        lineWidth={1}
        zIndex={zIndex + 0.1}
      />
    </>
  )
}
