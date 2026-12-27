import { css, useTheme } from "@emotion/react"
import useComponentSize from "@rehooks/component-size"
import type { TrackId } from "@signal-app/core"
import { clamp } from "lodash-es"
import { type FC, useEffect, useRef } from "react"
import { useSelectTrack } from "../../../actions"
import { Layout, WHEEL_SCROLL_RATE } from "../../../Constants"
import {
  HorizontalScaleScrollBar,
  VerticalScaleScrollBar,
} from "../../../components/inputs/ScaleScrollBar"
import { BAR_WIDTH } from "../../../components/inputs/ScrollBar"
import { isTouchPadEvent } from "../../../helpers/touchpad"
import { useContextMenu } from "../../../hooks/useContextMenu"
import { useIsCompact } from "../../../hooks/useIsCompact"
import { useRouter } from "../../../hooks/useRouter"
import { useSongSelector } from "../../../hooks/useSongSelector"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useTouch } from "../../../hooks/useTouch"
import { Ruler } from "../../ruler"
import { TrackName } from "../../track-list/components/TrackName"
import { useArrangeNoteTransform } from "../hooks/useArrangeNoteTransform"
import { useArrangeView } from "../hooks/useArrangeView"
import { useRulerSelectionGesture } from "../hooks/useRulerSelectionGesture"
import { useTrackScroll } from "../hooks/useTrackScroll"
import { ArrangeSelectionBar } from "./ArrangeCompactTools"
import { ArrangeContextMenu } from "./ArrangeContextMenu"
import { ArrangeTrackContextMenu } from "./ArrangeTrackContextMenu"
import { ArrangeViewCanvas } from "./canvas/ArrangeViewCanvas"

const trackHeaderStyle = css`
  width: 8rem;
  padding: 0 0.5rem;
  box-sizing: border-box;
  display: flex;
  border-bottom: 1px solid var(--color-divider);
  align-items: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  background: var(--color-background);

  &[data-selected="true"] {
    background-color: var(--color-background-secondary);
  }

  &[data-compact="true"] {
    width: 5.5rem;
    font-size: 0.8125rem;
  }
`

export const ArrangeView: FC = () => {
  const isCompact = useIsCompact()
  const { selectedTrackIndex, setSelectedTrackIndex } = useArrangeView()
  const { transform } = useArrangeNoteTransform()
  const trackIds = useSongSelector((song) => song.trackIds)
  const conductorTrackId = useSongSelector((song) => song.conductorTrack?.id)
  const {
    trackHeight,
    contentHeight,
    scaleY,
    scrollTop,
    setCanvasHeight,
    setScrollTop,
    setScaleY,
  } = useTrackScroll()
  const {
    setCanvasWidth,
    setScrollLeftInPixels,
    setScaleX,
    scaleAroundPointX,
  } = useTickScroll()

  const { contentWidth, scrollLeft, setAutoScroll } = useTickScroll()
  const { setPath } = useRouter()
  const selectTrack = useSelectTrack()
  const rulerSelectionGesture = useRulerSelectionGesture()

  const ref = useRef<HTMLDivElement>(null)
  const size = useComponentSize(ref)

  const setScrollLeft = (v: number) => {
    setScrollLeftInPixels(v)
    setAutoScroll(false)
  }

  const containerWidth = size.width

  const theme = useTheme()

  useEffect(() => {
    setCanvasWidth(containerWidth)
  }, [containerWidth, setCanvasWidth])

  useEffect(() => {
    setCanvasHeight(size.height)
  }, [size.height, setCanvasHeight])

  const onClickScaleUpHorizontal = () => scaleAroundPointX(0.2, 0)
  const onClickScaleDownHorizontal = () => scaleAroundPointX(-0.2, 0)
  const onClickScaleResetHorizontal = () => setScaleX(1)

  const onClickScaleUpVertical = () => setScaleY(scaleY * (1 + 0.2))
  const onClickScaleDownVertical = () => setScaleY(scaleY * (1 - 0.2))
  const onClickScaleResetVertical = () => setScaleY(1)

  const { onContextMenu, menuProps } = useContextMenu()
  const { onContextMenu: onTrackContextMenu, menuProps: trackMenuProps } =
    useContextMenu()

  const onWheel = (e: React.WheelEvent) => {
    if (e.shiftKey && (e.altKey || e.ctrlKey)) {
      // vertical zoom
      let scaleYDelta = isTouchPadEvent(e.nativeEvent)
        ? 0.02 * e.deltaY
        : 0.01 * e.deltaX
      scaleYDelta = clamp(scaleYDelta, -0.15, 0.15) // prevent acceleration to zoom too fast
      setScaleY(scaleY * (1 + scaleYDelta))
    } else if (e.altKey || e.ctrlKey) {
      // horizontal zoom
      const scaleFactor = isTouchPadEvent(e.nativeEvent) ? 0.01 : -0.01
      const scaleXDelta = clamp(e.deltaY * scaleFactor, -0.15, 0.15) // prevent acceleration to zoom too fast
      scaleAroundPointX(scaleXDelta, e.nativeEvent.offsetX)
    } else if (e.shiftKey) {
      // horizontal scroll; some browsers report Shift + wheel as deltaY
      const deltaX = e.deltaX !== 0 ? e.deltaX : e.deltaY
      setScrollLeftInPixels((prev) => prev + deltaX)
    } else {
      // scrolling
      const scaleFactor = isTouchPadEvent(e.nativeEvent)
        ? 1
        : 20 * transform.pixelsPerKey * WHEEL_SCROLL_RATE
      setScrollLeftInPixels((prev) => prev + e.deltaX)
      setScrollTop((prev) => prev + e.deltaY * scaleFactor)
    }
  }

  useTouch(ref, {
    onScroll: ({ x, y }) => {
      setScrollLeftInPixels((prev) => prev - x)
      setScrollTop((prev) => prev - y)
      setAutoScroll(false)
    },
    onPinch: (axis, ratio, center) => {
      if (axis === "x") {
        scaleAroundPointX(ratio - 1, center.x)
      } else {
        setScaleY((prev) => prev * ratio)
      }
    },
  })

  const openTrack = (trackId: TrackId) => {
    setPath("/track")
    selectTrack(trackId)
  }

  return (
    <div
      style={{
        flexGrow: 1,
        display: "flex",
        flexDirection: "row",
        position: "relative",
        background: "var(--color-background)",
        overflow: "hidden",
        // keeps the bar over the selection below sheets and dialogs
        isolation: isCompact ? "isolate" : undefined,
      }}
    >
      <div
        style={{
          position: "relative",
          borderRight: "1px solid var(--color-divider)",
        }}
      >
        <div
          style={{
            marginTop: Layout.rulerHeight,
            transform: `translateY(${-scrollTop}px)`,
          }}
        >
          {trackIds.map((trackId, i) => (
            <div
              css={trackHeaderStyle}
              style={{ height: trackHeight }}
              key={trackId}
              data-selected={i === selectedTrackIndex}
              data-compact={isCompact}
              onClick={() =>
                isCompact && trackId !== conductorTrackId
                  ? openTrack(trackId)
                  : setSelectedTrackIndex(i)
              }
              onDoubleClick={() => openTrack(trackId)}
              onContextMenu={(e) => {
                setSelectedTrackIndex(i)
                onTrackContextMenu(e)
              }}
            >
              <TrackName trackId={trackId} />
            </div>
          ))}
        </div>
        {!isCompact && (
          <div
            style={{
              position: "absolute",
              left: 0,
              bottom: 0,
              width: "100%",
              background: "var(--color-background)",
              height: BAR_WIDTH,
            }}
          />
        )}
      </div>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: "var(--size-ruler-height)",
          boxSizing: "border-box",
          borderBottom: "1px solid var(--color-divider)",
          background: "var(--color-background)",
        }}
      />
      <div
        style={{
          display: "flex",
          flexGrow: 1,
          flexDirection: "column",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          ref={ref}
          onWheel={onWheel}
          style={{
            display: "flex",
            flexGrow: 1,
            flexDirection: "column",
            position: "relative",
            overflow: "hidden",
            background: theme.darkBackgroundColor,
          }}
        >
          <Ruler
            onPointerDown={rulerSelectionGesture}
            style={{
              background: theme.backgroundColor,
              borderBottom: `1px solid ${theme.dividerColor}`,
              boxSizing: "border-box",
            }}
          />
          <ArrangeViewCanvas
            width={containerWidth}
            onContextMenu={onContextMenu}
          />
        </div>
        {isCompact ? (
          <ArrangeSelectionBar />
        ) : (
          <div
            style={{
              width: `calc(100% - ${BAR_WIDTH}px)`,
              position: "absolute",
              bottom: 0,
            }}
          >
            <HorizontalScaleScrollBar
              scrollOffset={scrollLeft}
              contentLength={contentWidth}
              viewportLength={containerWidth}
              onScroll={setScrollLeft}
              onClickScaleUp={onClickScaleUpHorizontal}
              onClickScaleDown={onClickScaleDownHorizontal}
              onClickScaleReset={onClickScaleResetHorizontal}
            />
          </div>
        )}
      </div>
      {!isCompact && (
        <>
          <div
            style={{
              height: `calc(100% - ${BAR_WIDTH}px)`,
              position: "absolute",
              top: 0,
              right: 0,
            }}
          >
            <VerticalScaleScrollBar
              scrollOffset={scrollTop}
              contentLength={contentHeight - BAR_WIDTH}
              onScroll={setScrollTop}
              onClickScaleUp={onClickScaleUpVertical}
              onClickScaleDown={onClickScaleDownVertical}
              onClickScaleReset={onClickScaleResetVertical}
            />
          </div>
          <div
            style={{
              width: BAR_WIDTH,
              height: BAR_WIDTH,
              position: "absolute",
              bottom: 0,
              right: 0,
              background: theme.backgroundColor,
            }}
          />
        </>
      )}
      <ArrangeContextMenu {...menuProps} />
      <ArrangeTrackContextMenu {...trackMenuProps} />
    </div>
  )
}
