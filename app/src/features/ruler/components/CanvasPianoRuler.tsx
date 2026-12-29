import { useTheme } from "@emotion/react"
import type { Range } from "@signal-app/core"
import type { LoopSetting } from "@signal-app/player"
import type React from "react"
import type { FC } from "react"
import { Layout } from "../../../Constants"
import DrawCanvas from "../../../components/DrawCanvas"
import type { TickTransform } from "../../../entities/transform/TickTransform"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { useTickScroll } from "../../../hooks/useTickScroll"
import type { Theme } from "../../../theme/Theme"
import type { RulerIncompleteMeasure } from "../hooks/useIncompleteMeasures"
import type { RulerBeat } from "../hooks/useRulerBeats"
import type { RulerTimeSignature } from "../hooks/useTimeSignatures"

const textPadding = 2
const TIME_SIGNATURE_HIT_WIDTH = 20
const TIME_SIGNATURE_HEIGHT = 16

function drawRuler(
  ctx: CanvasRenderingContext2D,
  height: number,
  beats: RulerBeat[],
  theme: Theme,
) {
  ctx.strokeStyle = theme.secondaryTextColor
  ctx.lineWidth = 1
  ctx.beginPath()

  beats.forEach(({ beat, x, label }) => {
    if (beat === 0) {
      ctx.moveTo(x, height / 2)
      ctx.lineTo(x, height)
    } else {
      ctx.moveTo(x, height * 0.8)
      ctx.lineTo(x, height)
    }
    if (label) {
      ctx.textBaseline = "top"
      ctx.font = `12px ${theme.canvasFont}`
      ctx.fillStyle = theme.secondaryTextColor
      ctx.fillText(label, x + textPadding, textPadding)
    }
  })

  ctx.closePath()
  ctx.stroke()
}

// Hatched, so that it does not look like a mistake in the measure numbers
function drawIncompleteMeasures(
  ctx: CanvasRenderingContext2D,
  height: number,
  measures: readonly RulerIncompleteMeasure[],
  theme: Theme,
) {
  const gap = 6
  ctx.strokeStyle = theme.tertiaryTextColor
  ctx.lineWidth = 1

  measures.forEach(({ x, width }) => {
    ctx.save()
    ctx.beginPath()
    ctx.rect(x, 0, width, height)
    ctx.clip()
    ctx.beginPath()
    for (let offset = 0; offset < width + height; offset += gap) {
      ctx.moveTo(x + offset, 0)
      ctx.lineTo(x + offset - height, height)
    }
    ctx.stroke()
    ctx.restore()
  })
}

function drawTimeRange(
  ctx: CanvasRenderingContext2D,
  range: Range,
  height: number,
  transform: TickTransform,
  theme: Theme,
) {
  const x = transform.getX(range[0])
  ctx.save()
  ctx.globalAlpha = 0.5
  ctx.fillStyle = theme.themeColor
  ctx.fillRect(x, 0, transform.getX(range[1]) - x, height)
  ctx.restore()
}

function drawLoopPoints(
  ctx: CanvasRenderingContext2D,
  loop: LoopSetting,
  height: number,
  transform: TickTransform,
  theme: Theme,
) {
  const flagSize = 8
  ctx.lineWidth = 1
  ctx.fillStyle = loop.enabled ? theme.themeColor : theme.secondaryTextColor
  ctx.strokeStyle = loop.enabled ? theme.themeColor : theme.secondaryTextColor
  ctx.beginPath()

  const beginX = transform.getX(loop.begin)
  const endX = transform.getX(loop.end)

  if (loop.begin !== null) {
    const x = beginX
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)

    ctx.moveTo(x, 0)
    ctx.lineTo(x + flagSize, 0)
    ctx.lineTo(x, flagSize)
  }

  if (loop.end !== null) {
    const x = endX
    ctx.moveTo(x, 0)
    ctx.lineTo(x, height)

    ctx.moveTo(x, 0)
    ctx.lineTo(x - flagSize, 0)
    ctx.lineTo(x, flagSize)
  }

  ctx.closePath()
  ctx.fill()
  ctx.stroke()
}

function drawFlag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  flagSize: number,
) {
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x + width + flagSize, y)
  ctx.lineTo(x + width, y + height)
  ctx.lineTo(x, y + height)
  ctx.lineTo(x, y)
  ctx.closePath()
  ctx.fill()
}

function drawTimeSignatures(
  ctx: CanvasRenderingContext2D,
  height: number,
  events: RulerTimeSignature[],
  theme: Theme,
) {
  ctx.textBaseline = "bottom"
  ctx.font = `11px ${theme.canvasFont}`
  events.forEach((e) => {
    const label = `${e.numerator}/${e.denominator}`
    const size = ctx.measureText(label)
    ctx.fillStyle = e.isSelected
      ? theme.themeColor
      : theme.secondaryBackgroundColor
    drawFlag(
      ctx,
      e.x,
      height - TIME_SIGNATURE_HEIGHT,
      size.width + textPadding * 2,
      TIME_SIGNATURE_HEIGHT,
      TIME_SIGNATURE_HEIGHT / 2,
    )
    ctx.fillStyle = e.isSelected ? theme.onSurfaceColor : theme.textColor
    ctx.fillText(label, e.x + textPadding, height - textPadding)
  })
}

export interface PianoRulerProps {
  rulerBeats: RulerBeat[]
  incompleteMeasures: readonly RulerIncompleteMeasure[]
  timeSignatures: RulerTimeSignature[]
  loop: LoopSetting | null
  // The selected range
  timeRange: Range | null
  // Not called for a press on a time signature that can be moved
  onPointerDown: React.PointerEventHandler<HTMLCanvasElement>
  onPointerDownTimeSignature: (
    e: React.PointerEvent<HTMLCanvasElement>,
    timeSignature: RulerTimeSignature,
  ) => void
  onClickTimeSignature: (
    e: React.MouseEvent<HTMLCanvasElement>,
    timeSignature: RulerTimeSignature,
    tick: number,
    exactTick: number,
  ) => void
  onClickRuler: (e: React.MouseEvent<HTMLCanvasElement>, tick: number) => void
  // `tick` is on the grid, `exactTick` is where the pointer is
  onRightClick: (
    e: React.MouseEvent<HTMLCanvasElement>,
    tick: number,
    exactTick: number,
  ) => void
  style?: React.CSSProperties | undefined
  className?: string | undefined
}

export const CanvasPianoRuler: FC<PianoRulerProps> = ({
  rulerBeats,
  incompleteMeasures,
  timeSignatures,
  loop,
  timeRange,
  onPointerDown,
  onPointerDownTimeSignature,
  onClickTimeSignature,
  onClickRuler,
  onRightClick,
  style,
  className,
}) => {
  const theme = useTheme()
  const { canvasWidth: width, scrollLeft, transform } = useTickScroll()
  const { quantizeRound } = useQuantizer()
  const height = Layout.rulerHeight

  const getTick = (offsetX: number) => transform.getTick(offsetX + scrollLeft)

  const getQuantizedTick = (offsetX: number) => quantizeRound(getTick(offsetX))

  // Only the flag itself, so that a range can be dragged in the space above it
  const timeSignatureHitTest = ({
    offsetX,
    offsetY,
  }: {
    offsetX: number
    offsetY: number
  }) => {
    if (offsetY < height - TIME_SIGNATURE_HEIGHT) {
      return undefined
    }
    const x = offsetX + scrollLeft
    return timeSignatures.findLast(
      (e) => e.x < x && e.x + TIME_SIGNATURE_HIT_WIDTH >= x,
    )
  }

  const _onPointerDown: React.PointerEventHandler<HTMLCanvasElement> = (e) => {
    const timeSignature = timeSignatureHitTest(e.nativeEvent)
    if (e.button === 0 && timeSignature?.isMovable) {
      onPointerDownTimeSignature(e, timeSignature)
    } else {
      onPointerDown(e)
    }
  }

  const onMouseDown: React.MouseEventHandler<HTMLCanvasElement> = (e) => {
    const timeSignature = timeSignatureHitTest(e.nativeEvent)
    const tick = getQuantizedTick(e.nativeEvent.offsetX)
    const exactTick = getTick(e.nativeEvent.offsetX)

    if (timeSignature !== undefined) {
      onClickTimeSignature(e, timeSignature, tick, exactTick)
    } else {
      if (e.button === 2) {
        onRightClick(e, tick, exactTick)
      } else {
        onClickRuler(e, tick)
      }
    }
  }

  const draw = (ctx: CanvasRenderingContext2D) => {
    ctx.clearRect(0, 0, width, height)
    ctx.save()
    ctx.translate(-scrollLeft + 0.5, 0)
    if (timeRange !== null) {
      drawTimeRange(ctx, timeRange, height, transform, theme)
    }
    drawIncompleteMeasures(ctx, height, incompleteMeasures, theme)
    drawRuler(ctx, height, rulerBeats, theme)
    if (loop !== null) {
      drawLoopPoints(ctx, loop, height, transform, theme)
    }
    drawTimeSignatures(ctx, height, timeSignatures, theme)
    ctx.restore()
  }

  return (
    <DrawCanvas
      data-ruler
      draw={draw}
      width={width}
      height={height}
      onPointerDown={_onPointerDown}
      onMouseDown={onMouseDown}
      onContextMenu={(e) => e.preventDefault()}
      style={style}
      className={className}
    />
  )
}
