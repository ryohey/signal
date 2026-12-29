import { useTheme } from "@emotion/react"
import { Transform } from "@ryohey/webgl-react"
import type { FC } from "react"
import { GLCanvas } from "../../../../components/GLCanvas/GLCanvas"
import { Beats } from "../../../../components/GLNodes/Beats"
import { PlaybackCursor } from "../../../../components/PlaybackCursor"
import { matrixFromTranslation } from "../../../../helpers/matrix"
import { useBeats } from "../../../../hooks/useBeats"
import type { AbstractMouseEvent } from "../../../../hooks/useContextMenu"
import { useIsCompact } from "../../../../hooks/useIsCompact"
import { useTickScroll } from "../../../../hooks/useTickScroll"
import { useArrangeView } from "../../hooks/useArrangeView"
import { useDragScrollGesture } from "../../hooks/useDragScrollGesture"
import { useSelectionGesture } from "../../hooks/useSelectionGesture"
import { useTrackScroll } from "../../hooks/useTrackScroll"
import { ArrangeViewSelection } from "./ArrangeViewSelection"
import { Lines } from "./Lines"
import { Notes } from "./Notes"

export interface ArrangeViewCanvasProps {
  width: number
  onContextMenu: (e: AbstractMouseEvent) => void
}

export const ArrangeViewCanvas: FC<ArrangeViewCanvasProps> = ({
  width,
  onContextMenu,
}) => {
  const beats = useBeats()
  const { scrollTop, contentHeight: height } = useTrackScroll()
  const { scrollLeft } = useTickScroll()
  const theme = useTheme()

  const selectionGesture = useSelectionGesture()
  const dragScrollGesture = useDragScrollGesture()
  const { compactTool } = useArrangeView()
  const isCompact = useIsCompact()

  const scrollXMatrix = matrixFromTranslation(-scrollLeft, 0)
  const scrollYMatrix = matrixFromTranslation(0, -scrollTop)
  const scrollXYMatrix = matrixFromTranslation(-scrollLeft, -scrollTop)

  const onPointerDown = (e: React.PointerEvent) => {
    switch (e.button) {
      case 0:
        if (isCompact && compactTool === "hand") {
          dragScrollGesture(e)
        } else {
          selectionGesture(e)
        }
        break
      case 1:
        dragScrollGesture(e)
        break
      default:
        break
    }
  }

  // The menu has to open after `pointerdown`. Otherwise it covers the canvas
  // before `mousedown`, which closes it again.
  const onMouseDown = (e: React.MouseEvent) => {
    if (e.button === 2) {
      onContextMenu(e)
    }
  }

  return (
    <div style={{ position: "relative", width, height }}>
      <GLCanvas
        width={width}
        height={height}
        onPointerDown={onPointerDown}
        onMouseDown={onMouseDown}
        onContextMenu={(e: React.MouseEvent) => e.preventDefault()}
        style={{ backgroundColor: theme.editorBackgroundColor }}
      >
        <Transform matrix={scrollYMatrix}>
          <Lines width={width} zIndex={0} />
        </Transform>
        <Transform matrix={scrollXMatrix}>
          <Beats height={height} beats={beats} zIndex={1} />
        </Transform>
        <Transform matrix={scrollXYMatrix}>
          <Notes zIndex={2} />
          <ArrangeViewSelection zIndex={3} />
        </Transform>
      </GLCanvas>
      <PlaybackCursor width={width} height={height} />
    </div>
  )
}
