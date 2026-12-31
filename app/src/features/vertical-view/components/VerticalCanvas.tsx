import { css, useTheme } from "@emotion/react"
import useComponentSize from "@rehooks/component-size"
import { type FC, useEffect, useRef } from "react"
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
  const canvasRef = useRef<HTMLCanvasElement>(null)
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

  const draw = (tick: number) => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!canvas || !ctx || width === 0 || height === 0) {
      return
    }
    // Setting the size clears the canvas, so do it right before drawing
    const ratio = window.devicePixelRatio
    const pixelWidth = Math.round(width * ratio)
    const pixelHeight = Math.round(height * ratio)
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth
      canvas.height = pixelHeight
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    drawVerticalView(ctx, scene, tick)
  }
  useHeardTickEffect(draw)

  // The browser empties the canvas when the graphics process restarts
  useEffect(() => {
    const canvas = canvasRef.current
    const onRestored = () => draw(getHeardTick())
    canvas?.addEventListener("contextrestored", onRestored)
    return () => canvas?.removeEventListener("contextrestored", onRestored)
  }, [draw])

  return (
    <div css={containerStyle} ref={containerRef} onPointerDown={onPointerDown}>
      <canvas
        ref={canvasRef}
        style={{ width, height }}
        data-testid="vertical-view"
      />
    </div>
  )
}
