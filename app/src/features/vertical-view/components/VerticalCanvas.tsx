import { css, useTheme } from "@emotion/react"
import useComponentSize from "@rehooks/component-size"
import { type FC, useRef } from "react"
import DrawCanvas from "../../../components/DrawCanvas"
import { getHeardTick, useHeardTickEffect } from "../../../hooks/usePlayer"
import { useSongSelector } from "../../../hooks/useSongSelector"
import { createKeyboardLayout, getKeyRange } from "../entities/KeyboardLayout"
import {
  drawVerticalView,
  type VerticalScene,
} from "../helpers/drawVerticalView"
import { useScrub } from "../hooks/useScrub"
import { useVerticalNoteColors } from "../hooks/useVerticalNoteColors"
import { useVerticalTracks } from "../hooks/useVerticalTracks"
import { useShownTrackId, useVerticalZoom } from "../hooks/useVerticalView"

// The length of a white key, compared to its width and to the height of the view
const KEY_ASPECT_RATIO = 6
const MAX_KEYBOARD_HEIGHT = 0.3
const MIN_KEYBOARD_HEIGHT = 64

const containerStyle = css`
  position: relative;
  flex-grow: 1;
  min-height: 0;
  overflow: hidden;
  touch-action: none;
  cursor: grab;

  &:active {
    cursor: grabbing;
  }

  canvas {
    position: absolute;
    top: 0;
    left: 0;
  }
`

/**
 * It is drawn in every frame during playback, so it reads the position without
 * rendering React components.
 */
export const VerticalCanvas: FC = () => {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<DrawCanvas>(null)
  const { width, height } = useComponentSize(containerRef)
  const theme = useTheme()
  const tracks = useVerticalTracks()
  const getColors = useVerticalNoteColors()
  const { shownTrackId } = useShownTrackId()
  const { pixelsPerQuarter } = useVerticalZoom()
  const measures = useSongSelector((song) => song.measures)
  const timebase = useSongSelector((song) => song.timebase)

  // The keyboard and the colors stay the same when only one track is shown
  const keyRange = getKeyRange(
    tracks.flatMap((track) => track.notes.map((note) => note.noteNumber)),
  )
  const keys = createKeyboardLayout(keyRange, width)
  const keyWidth = keys[0].width
  const pixelsPerTick = pixelsPerQuarter / timebase

  const scene: VerticalScene = {
    width,
    height,
    keyboardHeight: Math.round(
      Math.max(
        MIN_KEYBOARD_HEIGHT,
        Math.min(keyWidth * KEY_ASPECT_RATIO, height * MAX_KEYBOARD_HEIGHT),
      ),
    ),
    pixelsPerTick,
    keys,
    tracks: tracks
      .map((track, i) => ({
        id: track.id,
        notes: track.notes,
        colors: getColors(track, i),
      }))
      .filter(({ id }) => shownTrackId === null || id === shownTrackId),
    measures,
    timebase,
    theme,
  }

  const { onPointerDown } = useScrub(containerRef, pixelsPerTick)

  const draw = (ctx: CanvasRenderingContext2D) => {
    if (width === 0 || height === 0) {
      return
    }
    drawVerticalView(ctx, scene, getHeardTick())
  }

  useHeardTickEffect(() => canvasRef.current?.drawCanvas())

  return (
    <div css={containerStyle} ref={containerRef} onPointerDown={onPointerDown}>
      <DrawCanvas
        ref={canvasRef}
        draw={draw}
        width={width}
        height={height}
        data-testid="vertical-view"
      />
    </div>
  )
}
