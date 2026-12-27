import useComponentSize from "@rehooks/component-size"
import { type FC, useEffect, useRef } from "react"
import { Layout } from "../../../Constants"
import {
  BAR_WIDTH,
  HorizontalScrollBar,
} from "../../../components/inputs/ScrollBar"
import { useIsCompact } from "../../../hooks/useIsCompact"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useTouch } from "../../../hooks/useTouch"
import { Ruler } from "../../ruler"
import { useTempoTransform } from "../hooks/useTempoTransform"
import { TempoGraphCanvas } from "./canvas/TempoGraphCanvas"
import { TempoSelectionBar } from "./TempoCompactTools"
import { TempoGraphAxis } from "./TempoGraphAxis"

const AXIS_WIDTH = 64
const COMPACT_AXIS_WIDTH = 48

export const TempoGraph: FC = () => {
  const { transform, setCanvasHeight } = useTempoTransform()
  const {
    contentWidth,
    scrollLeft: _scrollLeft,
    setCanvasWidth,
    setScrollLeftInPixels,
    setAutoScroll,
  } = useTickScroll()

  const isCompact = useIsCompact()
  const axisWidth = isCompact ? COMPACT_AXIS_WIDTH : AXIS_WIDTH

  const ref = useRef<HTMLDivElement>(null)
  const size = useComponentSize(ref)

  const setScrollLeft = (x: number) => {
    setScrollLeftInPixels(x)
    setAutoScroll(false)
  }

  const onWheel = (e: React.WheelEvent) => {
    if (e.shiftKey) {
      // horizontal scroll; some browsers report Shift + wheel as deltaY
      const deltaX = e.deltaX !== 0 ? e.deltaX : e.deltaY
      setScrollLeftInPixels((prev) => prev + deltaX)
    } else {
      setScrollLeftInPixels((prev) => prev + e.deltaX)
    }
  }

  useTouch(ref, {
    onScroll: ({ x }) => {
      setScrollLeftInPixels((prev) => prev - x)
      setAutoScroll(false)
    },
  })

  const scrollLeft = Math.floor(_scrollLeft)

  const containerWidth = size.width
  const containerHeight = size.height

  const contentHeight =
    containerHeight - Layout.rulerHeight - (isCompact ? 0 : BAR_WIDTH)

  useEffect(() => {
    setCanvasWidth(containerWidth)
    setCanvasHeight(contentHeight)
  }, [containerWidth, contentHeight, setCanvasWidth, setCanvasHeight])

  return (
    <div
      style={{
        position: "relative",
        flexGrow: 1,
        background: "var(--color-background)",
        color: "var(--color-text-secondary)",
        // keeps the bar over the selection below sheets and dialogs
        isolation: isCompact ? "isolate" : undefined,
      }}
      ref={ref}
      onWheel={onWheel}
    >
      <Ruler
        style={{
          position: "absolute",
          left: axisWidth,
          top: 0,
          background: "var(--color-background)",
          borderBottom: "1px solid var(--color-divider)",
          boxSizing: "border-box",
        }}
      />
      <TempoGraphCanvas
        style={{
          position: "absolute",
          top: Layout.rulerHeight,
          left: axisWidth,
          backgroundColor: "var(--color-editor-background)",
        }}
        width={containerWidth}
        height={contentHeight}
      />
      <TempoGraphAxis
        width={axisWidth}
        offset={Layout.rulerHeight}
        transform={transform}
      />
      {isCompact ? (
        <TempoSelectionBar />
      ) : (
        <HorizontalScrollBar
          scrollOffset={scrollLeft}
          contentLength={contentWidth}
          onScroll={setScrollLeft}
        />
      )}
    </div>
  )
}
