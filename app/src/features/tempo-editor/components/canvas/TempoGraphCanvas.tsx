import { GLCanvas, Transform } from "@ryohey/webgl-react"
import { type CSSProperties, type FC, useMemo } from "react"
import { Beats } from "../../../../components/GLNodes/Beats"
import { Cursor } from "../../../../components/GLNodes/Cursor"
import { matrixFromTranslation } from "../../../../helpers/matrix"
import { useBeats } from "../../../../hooks/useBeats"
import { useCursorX, useTickScroll } from "../../../../hooks/useTickScroll"
import { useCreateSelectionGesture } from "../../hooks/useCreateSelectionGesture"
import { useDragScrollGesture } from "../../hooks/useDragScrollGesture"
import { usePencilGesture } from "../../hooks/usePencilGesture"
import { useTempoEditor } from "../../hooks/useTempoEditor"
import { useTempoTransform } from "../../hooks/useTempoTransform"
import { Lines } from "./Lines"
import { TempoGraphSelection } from "./TempoGraphSelection"
import { TempoItems } from "./TempoItems"

export interface TempoGraphCanvasProps {
  width: number
  height: number
  style?: CSSProperties
  className?: string
}

export const TempoGraphCanvas: FC<TempoGraphCanvasProps> = ({
  width,
  height,
  style,
  className,
}) => {
  const { mouseMode } = useTempoEditor()
  const { transform } = useTempoTransform()
  const beats = useBeats()
  const { scrollLeft: _scrollLeft } = useTickScroll()
  const cursorX = useCursorX()
  const pencilGesture = usePencilGesture()
  const createSelectionGesture = useCreateSelectionGesture()
  const dragScrollGesture = useDragScrollGesture()

  const scrollLeft = Math.floor(_scrollLeft)

  const getLocal = (e: MouseEvent) => ({
    x: e.offsetX + scrollLeft,
    y: e.offsetY,
  })

  const currentGesture =
    mouseMode === "pencil" ? pencilGesture : createSelectionGesture

  const onMouseDownGraph = (e: React.MouseEvent) => {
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

  const scrollXMatrix = useMemo(
    () => matrixFromTranslation(-scrollLeft, 0),
    [scrollLeft],
  )

  const cursor = useMemo(
    () =>
      mouseMode === "pencil"
        ? `url("./cursor-pencil.svg") 0 20, pointer`
        : "auto",
    [mouseMode],
  )

  return (
    <GLCanvas
      width={width}
      height={height}
      onMouseDown={onMouseDownGraph}
      style={style}
      className={className}
      cursor={cursor}
    >
      <Lines width={width} zIndex={0} />
      <Transform matrix={scrollXMatrix}>
        <Beats height={height} beats={beats} zIndex={1} />
        <TempoItems width={width} zIndex={2} />
        <TempoGraphSelection zIndex={3} />
        <Cursor x={cursorX} height={height} zIndex={4} />
      </Transform>
    </GLCanvas>
  )
}
