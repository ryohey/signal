import { useTheme } from "@emotion/react"
import styled from "@emotion/styled"
import { GLCanvas, Transform } from "@ryohey/webgl-react"
import type { FC } from "react"
import { Beats } from "../../../../components/GLNodes/Beats"
import { PlaybackCursor } from "../../../../components/PlaybackCursor"
import { matrixFromTranslation } from "../../../../helpers/matrix"
import { useBeats } from "../../../../hooks/useBeats"
import { useTickScroll } from "../../../../hooks/useTickScroll"
import type { ControlContentProps } from "../ControlLayout"
import { LyricCells } from "./LyricCells"

const Parent = styled.div`
  position: absolute;
  top: 0;
`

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
    <Parent style={{ left: axisWidth, width, height }}>
      <LyricsBeats width={width} height={height} />
      <LyricCells width={width} height={height} />
      <PlaybackCursor width={width} height={height} />
    </Parent>
  )
}
