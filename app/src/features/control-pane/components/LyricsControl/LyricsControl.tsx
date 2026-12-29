import { useTheme } from "@emotion/react"
import { Transform } from "@ryohey/webgl-react"
import type { FC } from "react"
import { GLCanvas } from "../../../../components/GLCanvas/GLCanvas"
import { Beats } from "../../../../components/GLNodes/Beats"
import { PlaybackCursor } from "../../../../components/PlaybackCursor"
import { matrixFromTranslation } from "../../../../helpers/matrix"
import { useBeats } from "../../../../hooks/useBeats"
import { useTickScroll } from "../../../../hooks/useTickScroll"
import type { ControlContentProps } from "../ControlLayout"
import { LyricCells } from "./LyricCells"

const LyricsBeats: FC<{ width: number; height: number }> = ({
  width,
  height,
}) => {
  const beats = useBeats()
  const { scrollLeft } = useTickScroll()
  const theme = useTheme()

  return (
    <GLCanvas
      width={width}
      height={height}
      style={{ backgroundColor: theme.editorBackgroundColor }}
    >
      <Transform matrix={matrixFromTranslation(-scrollLeft, 0)}>
        <Beats height={height} beats={beats} zIndex={0} />
      </Transform>
    </GLCanvas>
  )
}

export const LyricsControl: FC<ControlContentProps> = ({
  width,
  height,
  axisWidth,
}) => {
  return (
    <div
      style={{ position: "absolute", top: 0, left: axisWidth, width, height }}
    >
      <LyricsBeats width={width} height={height} />
      <LyricCells width={width} height={height} />
      <PlaybackCursor width={width} height={height} />
    </div>
  )
}
