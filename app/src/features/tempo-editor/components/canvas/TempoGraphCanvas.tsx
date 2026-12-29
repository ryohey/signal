import { Transform } from "@ryohey/webgl-react"
import { Point } from "@signal-app/geometry"
import type { CSSProperties, FC } from "react"
import { GLCanvas } from "../../../../components/GLCanvas/GLCanvas"
import { Beats } from "../../../../components/GLNodes/Beats"
import { PlaybackCursor } from "../../../../components/PlaybackCursor"
import { matrixFromTranslation } from "../../../../helpers/matrix"
import { getOffsetPos } from "../../../../helpers/mouseEvent"
import { useBeats } from "../../../../hooks/useBeats"
import { useTickScroll } from "../../../../hooks/useTickScroll"
import { useCreateSelectionGesture } from "../../hooks/useCreateSelectionGesture"
import { useDragScrollGesture } from "../../hooks/useDragScrollGesture"
import { usePencilGesture } from "../../hooks/usePencilGesture"
import { useTempoTool } from "../../hooks/useTempoEditor"
import { useTempoTransform } from "../../hooks/useTempoTransform"
import { Lines } from "./Lines"
import { TempoGraphSelection } from "./TempoGraphSelection"
import { TempoItems } from "./TempoItems"

export interface TempoGraphCanvasProps {
  width: number
  height: number
  style?: CSSProperties
  // must position the element, the cursor is placed in it
  className?: string
}

export const TempoGraphCanvas: FC<TempoGraphCanvasProps> = ({
  width,
  height,
  style,
  className,
}) => {
  const tool = useTempoTool()
  const { transform } = useTempoTransform()
  const beats = useBeats()
  const { scrollLeft: _scrollLeft } = useTickScroll()
  const pencilGesture = usePencilGesture()
  const createSelectionGesture = useCreateSelectionGesture()
  const dragScrollGesture = useDragScrollGesture()

  const scrollLeft = Math.floor(_scrollLeft)

  const getLocal = (e: PointerEvent) =>
    Point.add(getOffsetPos(e), { x: scrollLeft, y: 0 })

  const currentGesture = {
    hand: dragScrollGesture,
    pencil: pencilGesture,
    selection: createSelectionGesture,
  }[tool]

  const onPointerDownGraph = (e: React.PointerEvent) => {
    switch (e.button) {
      case 0:
        currentGesture(e.nativeEvent, getLocal(e.nativeEvent), transform)
        break
      case 1:
        dragScrollGesture(e.nativeEvent)
        break
      default:
        break
    }
  }

  const scrollXMatrix = matrixFromTranslation(-scrollLeft, 0)

  const cursor =
    tool === "pencil" ? `url("./cursor-pencil.svg") 0 20, pointer` : "auto"

  return (
    <div style={{ ...style, width, height }} className={className}>
      <GLCanvas
        width={width}
        height={height}
        onPointerDown={onPointerDownGraph}
        cursor={cursor}
      >
        <Lines width={width} zIndex={0} />
        <Transform matrix={scrollXMatrix}>
          <Beats height={height} beats={beats} zIndex={1} />
          <TempoItems width={width} zIndex={2} />
          <TempoGraphSelection zIndex={3} />
        </Transform>
      </GLCanvas>
      <PlaybackCursor width={width} height={height} />
    </div>
  )
}
