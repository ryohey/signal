import styled from "@emotion/styled"
import useComponentSize from "@rehooks/component-size"
import { type FC, useEffect, useRef } from "react"
import { Layout } from "../../../Constants"
import {
  BAR_WIDTH,
  HorizontalScrollBar,
} from "../../../components/inputs/ScrollBar"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useTouch } from "../../../hooks/useTouch"
import { Ruler } from "../../ruler"
import { useTempoTransform } from "../hooks/useTempoTransform"
import { TempoGraphCanvas } from "./canvas/TempoGraphCanvas"
import { TempoGraphAxis } from "./TempoGraphAxis"

const Wrapper = styled.div`
  position: relative;
  flex-grow: 1;
  background: var(--color-background);
  color: var(--color-text-secondary);
`

const AXIS_WIDTH = 64

const StyledRuler = styled(Ruler)`
  position: absolute;
  left: ${AXIS_WIDTH}px;
  top: 0;
  background: var(--color-background);
  border-bottom: 1px solid var(--color-divider);
  box-sizing: border-box;
`

const StyledGraphCanvas = styled(TempoGraphCanvas)`
  position: absolute;
  top: ${Layout.rulerHeight}px;
  left: ${AXIS_WIDTH}px;
  background-color: var(--color-editor-background);
`

export const TempoGraph: FC = () => {
  const { transform, setCanvasHeight } = useTempoTransform()
  const {
    contentWidth,
    scrollLeft: _scrollLeft,
    setCanvasWidth,
    setScrollLeftInPixels,
    setAutoScroll,
  } = useTickScroll()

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

  const contentHeight = containerHeight - Layout.rulerHeight - BAR_WIDTH

  useEffect(() => {
    setCanvasWidth(containerWidth)
    setCanvasHeight(contentHeight)
  }, [containerWidth, contentHeight, setCanvasWidth, setCanvasHeight])

  return (
    <Wrapper ref={ref} onWheel={onWheel}>
      <StyledRuler />
      <StyledGraphCanvas width={containerWidth} height={contentHeight} />
      <TempoGraphAxis
        width={AXIS_WIDTH}
        offset={Layout.rulerHeight}
        transform={transform}
      />
      <HorizontalScrollBar
        scrollOffset={scrollLeft}
        contentLength={contentWidth}
        onScroll={setScrollLeft}
      />
    </Wrapper>
  )
}
