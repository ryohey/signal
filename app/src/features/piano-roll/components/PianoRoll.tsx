import styled from "@emotion/styled"
import useComponentSize from "@rehooks/component-size"
import { clamp } from "lodash-es"
import { type FC, useEffect, useRef } from "react"
import { Layout, WHEEL_SCROLL_RATE } from "../../../Constants"
import {
  HorizontalScaleScrollBar,
  VerticalScaleScrollBar,
} from "../../../components/inputs/ScaleScrollBar"
import { isTouchPadEvent } from "../../../helpers/touchpad"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useTouch } from "../../../hooks/useTouch"
import ControlPane from "../../control-pane/components/ControlPane"
import { useIsRhythmTrack } from "../hooks/useIsRhythmTrack"
import { useKeyScroll } from "../hooks/useKeyScroll"
import { useNoteCoordTransform } from "../hooks/useNoteCoordTransform"
import { usePianoNotesKeyboardShortcut } from "../hooks/usePianoNotesKeyboardShortcut"
import { usePianoRoll } from "../hooks/usePianoRoll"
import { PianoRollStage } from "./PianoRollStage"
import { StyledSplitPane } from "./StyledSplitPane"

const Parent = styled.div`
  flex-grow: 1;
  background: var(--color-background);
  position: relative;
`

const Alpha = styled.div`
  flex-grow: 1;
  position: relative;
  outline: none;
`

const Beta = styled.div`
  border-top: 1px solid var(--color-divider);
  height: calc(100% - 17px);
`

const PianoRollWrapper: FC = () => {
  const { transform, scrollBy } = useNoteCoordTransform()
  const { setActivePane } = usePianoRoll()
  const isRhythmTrack = useIsRhythmTrack()
  const {
    contentHeight,
    scrollTop,
    scaleAroundPointY,
    setScrollTop: setScrollTopInPixels,
    setScaleY,
  } = useKeyScroll()
  const {
    scrollLeft,
    contentWidth,
    scaleAroundPointX,
    setAutoScroll,
    setScrollLeftInPixels,
    setScaleX,
    canvasWidth,
  } = useTickScroll()
  const keyboardShortcutProps = usePianoNotesKeyboardShortcut()

  const ref = useRef(null)
  const size = useComponentSize(ref)

  const alphaRef = useRef<HTMLDivElement>(null)
  const { height: alphaHeight = 0 } = useComponentSize(alphaRef)
  const keyWidth = isRhythmTrack
    ? Layout.keyWidth + Layout.drumKeysWidth
    : Layout.keyWidth

  const onClickScaleUpHorizontal = () => scaleAroundPointX(0.2, 0)
  const onClickScaleDownHorizontal = () => scaleAroundPointX(-0.2, 0)
  const onClickScaleResetHorizontal = () => setScaleX(1)

  const onClickScaleUpVertical = () => scaleAroundPointY(0.2, 0)
  const onClickScaleDownVertical = () => scaleAroundPointY(-0.2, 0)
  const onClickScaleResetVertical = () => setScaleY(1)

  const onWheel = (e: React.WheelEvent) => {
    if (e.shiftKey && (e.altKey || e.ctrlKey)) {
      // vertical zoom
      let scaleYDelta = isTouchPadEvent(e.nativeEvent)
        ? 0.02 * e.deltaY
        : 0.01 * e.deltaX
      scaleYDelta = clamp(scaleYDelta, -0.15, 0.15) // prevent acceleration to zoom too fast
      scaleAroundPointY(scaleYDelta, e.nativeEvent.offsetY)
    } else if (e.altKey || e.ctrlKey) {
      // horizontal zoom
      const scaleFactor = isTouchPadEvent(e.nativeEvent) ? 0.01 : -0.01
      const scaleXDelta = clamp(e.deltaY * scaleFactor, -0.15, 0.15) // prevent acceleration to zoom too fast
      scaleAroundPointX(scaleXDelta, e.nativeEvent.offsetX)
    } else if (e.shiftKey) {
      // horizontal scroll; some browsers report Shift + wheel as deltaY
      const deltaX = e.deltaX !== 0 ? e.deltaX : e.deltaY
      scrollBy(-deltaX, 0)
    } else {
      // scrolling
      const scaleFactor = isTouchPadEvent(e.nativeEvent)
        ? 1
        : transform.pixelsPerKey * WHEEL_SCROLL_RATE
      const deltaY = e.deltaY * scaleFactor
      scrollBy(-e.deltaX, -deltaY)
    }
  }

  useTouch(alphaRef, {
    onScroll: ({ x, y }) => {
      scrollBy(x, y)
      setAutoScroll(false)
    },
    onPinch: (axis, ratio, center) => {
      if (axis === "x") {
        scaleAroundPointX(ratio - 1, center.x)
      } else {
        scaleAroundPointY(ratio - 1, center.y)
      }
    },
  })

  const onChangeSplitPane = () => {
    setScrollTopInPixels(scrollTop)
  }

  const onFocusNotes = () => setActivePane("notes")

  const onBlurNotes = () => setActivePane(null)

  useEffect(
    () => () => {
      setActivePane(null)
    },
    [setActivePane],
  )

  return (
    <Parent ref={ref}>
      <StyledSplitPane
        split="horizontal"
        minSize={50}
        defaultSize={"60%"}
        onChange={onChangeSplitPane}
      >
        <Alpha
          onWheel={onWheel}
          ref={alphaRef}
          {...keyboardShortcutProps}
          onFocus={onFocusNotes}
          onBlur={onBlurNotes}
          tabIndex={0}
        >
          <PianoRollStage
            width={size.width}
            height={alphaHeight}
            keyWidth={keyWidth}
          />
          <VerticalScaleScrollBar
            scrollOffset={scrollTop}
            contentLength={contentHeight}
            onScroll={setScrollTopInPixels}
            onClickScaleUp={onClickScaleUpVertical}
            onClickScaleDown={onClickScaleDownVertical}
            onClickScaleReset={onClickScaleResetVertical}
          />
        </Alpha>
        <Beta>
          <ControlPane axisWidth={keyWidth} />
        </Beta>
      </StyledSplitPane>
      <HorizontalScaleScrollBar
        scrollOffset={scrollLeft}
        contentLength={contentWidth}
        viewportLength={canvasWidth}
        onScroll={(v: number) => {
          setScrollLeftInPixels(v)
          setAutoScroll(false)
        }}
        onClickScaleUp={onClickScaleUpHorizontal}
        onClickScaleDown={onClickScaleDownHorizontal}
        onClickScaleReset={onClickScaleResetHorizontal}
      />
    </Parent>
  )
}

export default PianoRollWrapper
