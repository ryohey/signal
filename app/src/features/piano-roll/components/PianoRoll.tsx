import useComponentSize from "@rehooks/component-size"
import { useAtomValue } from "jotai"
import { clamp } from "lodash-es"
import { type FC, useEffect, useRef } from "react"
import { Layout, WHEEL_SCROLL_RATE } from "../../../Constants"
import {
  CompactSelectionActions,
  isLaneOpenAtom,
} from "../../../components/Compact/CompactPianoRollTools"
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
import { usePianoNotesKeyboardShortcut } from "../hooks/usePianoNotesKeyboardShortcut"
import { usePianoRoll } from "../hooks/usePianoRoll"
import { PianoRollStage } from "./PianoRollStage"
import { StyledSplitPane } from "./StyledSplitPane"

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
  const isCompact = useIsCompact()
  const isLaneOpen = useAtomValue(isLaneOpenAtom)
  const keyWidth = isCompact
    ? isRhythmTrack
      ? Layout.compactDrumKeysWidth
      : Layout.compactKeyWidth
    : isRhythmTrack
      ? Layout.keyWidth + Layout.drumKeysWidth
      : Layout.keyWidth

  // keys as high as a finger can hit
  useEffect(() => {
    setScaleY(isCompact ? 1.4 : 1)
  }, [isCompact, setScaleY])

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

  if (isCompact) {
    return (
      <div
        style={{
          flexGrow: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          background: "var(--color-background)",
        }}
        ref={ref}
      >
        <div
          style={{
            flexGrow: 1,
            position: "relative",
            outline: "none",
            overflow: "hidden",
            isolation: "isolate",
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
          <CompactSelectionActions />
        </div>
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
        <div
          style={{ flexGrow: 1, position: "relative", outline: "none" }}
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
          <VerticalScaleScrollBar
            scrollOffset={scrollTop}
            contentLength={contentHeight}
            onScroll={setScrollTopInPixels}
            onClickScaleUp={onClickScaleUpVertical}
            onClickScaleDown={onClickScaleDownVertical}
            onClickScaleReset={onClickScaleResetVertical}
          />
        </div>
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
