import useComponentSize from "@rehooks/component-size"
import { clamp } from "lodash-es"
import { type FC, useEffect, useRef } from "react"
import { WHEEL_SCROLL_RATE } from "../../../Constants"
import {
  HorizontalScaleScrollBar,
  VerticalScaleScrollBar,
} from "../../../components/inputs/ScaleScrollBar"
import { isTouchPadEvent } from "../../../helpers/touchpad"
import { useIsCompact } from "../../../hooks/useIsCompact"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useTouch } from "../../../hooks/useTouch"
import ControlPane from "../../control-pane/components/ControlPane"
import { useIsRhythmTrack } from "../hooks/useIsRhythmTrack"
import { useKeyScroll } from "../hooks/useKeyScroll"
import { useNoteCoordTransform } from "../hooks/useNoteCoordTransform"
import { usePianoKeysLayout } from "../hooks/usePianoKeysLayout"
import { usePianoNotesKeyboardShortcut } from "../hooks/usePianoNotesKeyboardShortcut"
import { usePianoRoll } from "../hooks/usePianoRoll"
import { useRevealNotes } from "../hooks/useRevealNotes"
import { PianoRollMenuItems } from "./compact/PianoRollMenuItems"
import { PianoRollSelectionBar } from "./compact/PianoRollSelectionBar"
import { PianoRollTools, useIsLaneOpen } from "./compact/PianoRollTools"
import { PianoRollStage } from "./PianoRollStage"
import { StyledSplitPane } from "./StyledSplitPane"

const RevealNotes: FC = () => {
  useRevealNotes()
  return null
}

const PianoRollWrapper: FC = () => {
  const { transform, scrollBy } = useNoteCoordTransform()
  const { setActivePane } = usePianoRoll()
  const isRhythmTrack = useIsRhythmTrack()
  const isCompact = useIsCompact()
  const [isLaneOpen] = useIsLaneOpen()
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
  const pianoKeysLayout = usePianoKeysLayout()
  const keyWidth = isRhythmTrack
    ? pianoKeysLayout.keyWidth + pianoKeysLayout.drumKeysWidth
    : pianoKeysLayout.keyWidth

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

  const notesPane = (
    <div
      style={{
        flexGrow: 1,
        position: "relative",
        outline: "none",
        // the piano keys are higher than the pane
        overflow: isCompact ? "hidden" : undefined,
        // keeps the bar over the selection below sheets and dialogs
        isolation: isCompact ? "isolate" : undefined,
      }}
      onWheel={onWheel}
      ref={alphaRef}
      {...keyboardShortcutProps}
      onFocus={onFocusNotes}
      onBlur={onBlurNotes}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: The editor needs focus to receive keyboard shortcuts.
      tabIndex={0}
    >
      <PianoRollStage
        width={size.width}
        height={alphaHeight}
        keyWidth={keyWidth}
      />
      {isCompact && <PianoRollSelectionBar />}
      {/* Two fingers scroll and zoom on a phone */}
      {!isCompact && (
        <VerticalScaleScrollBar
          scrollOffset={scrollTop}
          contentLength={contentHeight}
          onScroll={setScrollTopInPixels}
          onClickScaleUp={onClickScaleUpVertical}
          onClickScaleDown={onClickScaleDownVertical}
          onClickScaleReset={onClickScaleResetVertical}
        />
      )}
    </div>
  )

  if (isCompact) {
    return (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          minWidth: 0,
          background: "var(--color-background)",
        }}
        ref={ref}
      >
        <RevealNotes />
        <PianoRollTools />
        <PianoRollMenuItems />
        {notesPane}
        {isLaneOpen && (
          <div
            style={{
              height: "36%",
              flexShrink: 0,
              borderTop: "1px solid var(--color-divider)",
            }}
          >
            <ControlPane axisWidth={keyWidth} />
          </div>
        )}
      </div>
    )
  }

  return (
    <div
      style={{
        flexGrow: 1,
        background: "var(--color-background)",
        position: "relative",
      }}
      ref={ref}
    >
      <StyledSplitPane
        split="horizontal"
        minSize={50}
        defaultSize={"60%"}
        onChange={onChangeSplitPane}
      >
        {notesPane}
        <div
          style={{
            borderTop: "1px solid var(--color-divider)",
            height: "calc(100% - 17px)",
          }}
        >
          <ControlPane axisWidth={keyWidth} />
        </div>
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
    </div>
  )
}

export default PianoRollWrapper
