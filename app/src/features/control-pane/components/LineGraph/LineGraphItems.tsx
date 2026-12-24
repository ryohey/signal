import { useTheme } from "@emotion/react"
import { BorderedCircles, HitArea, Rectangles } from "@ryohey/webgl-react"
import type { Point, Rect } from "@signal-app/geometry"
import Color from "color"
import { partition } from "lodash-es"
import type { FC } from "react"
import { colorToVec4 } from "../../../../gl/color"
import { joinObjects } from "../../../../helpers/array"

export interface LineGraphItemsProps {
  width: number
  scrollLeft: number
  items: (Point & { id: number })[]
  controlPoints: (Rect & { id: number })[]
  selectedEventIds: readonly number[]
  lineWidth: number
  zIndex: number
  onPointerDownItem?: (e: PointerEvent, itemId: number) => void
}

export const LineGraphItems: FC<LineGraphItemsProps> = ({
  width,
  scrollLeft,
  items,
  selectedEventIds,
  controlPoints,
  lineWidth,
  zIndex,
  onPointerDownItem,
}) => {
  const theme = useTheme()
  const right = scrollLeft + width
  const values = items.map((i) => ({ ...i, id: i.id }))
  const rects = createLineRects(values, lineWidth, right)
  const [highlightedItems, nonHighlightedItems] = partition(
    controlPoints,
    (i) => selectedEventIds.includes(i.id),
  )

  return (
    <>
      <Rectangles
        rects={rects}
        color={colorToVec4(Color(theme.themeColor))}
        zIndex={zIndex}
      />
      <BorderedCircles
        rects={nonHighlightedItems}
        zIndex={zIndex + 0.1}
        strokeColor={colorToVec4(Color(theme.themeColor))}
        fillColor={colorToVec4(Color(theme.themeColor))}
      />
      <BorderedCircles
        rects={highlightedItems}
        zIndex={zIndex + 0.2}
        strokeColor={colorToVec4(Color(theme.themeColor))}
        fillColor={colorToVec4(Color(theme.onSurfaceColor))}
      />
      {controlPoints.map((item) => (
        <LineGraphItemHitArea
          key={item.id}
          bounds={getHitBounds(item)}
          itemId={item.id}
          zIndex={zIndex}
          onPointerDown={onPointerDownItem}
        />
      ))}
    </>
  )
}

// The points are too small for a finger
const TOUCH_HIT_SIZE = 24
const isTouchScreen = window.matchMedia?.("(pointer: coarse)").matches ?? false

const getHitBounds = (bounds: Rect): Rect => {
  const margin = isTouchScreen ? (TOUCH_HIT_SIZE - bounds.width) / 2 : 0
  return {
    x: bounds.x - margin,
    y: bounds.y - margin,
    width: bounds.width + margin * 2,
    height: bounds.height + margin * 2,
  }
}

const createLineRects = (
  values: Point[],
  lineWidth: number,
  right: number,
): Rect[] => {
  const horizontalLineRects = values.map(({ x, y }, i) => {
    const next = values[i + 1]
    const nextX = next ? next.x : right // 次がなければ右端まで描画する
    return {
      x,
      y: y - lineWidth / 2,
      width: nextX - x,
      height: lineWidth,
    }
  })

  // add vertical lines between horizontal lines
  return joinObjects<Rect>(horizontalLineRects, (prev, next) => {
    const y = Math.min(prev.y, next.y)
    const height = Math.abs(prev.y - next.y) + lineWidth
    return {
      x: next.x - lineWidth / 2,
      y,
      width: lineWidth,
      height,
    }
  })
}

const LineGraphItemHitArea: FC<{
  bounds: Rect
  itemId: number
  zIndex: number
  onPointerDown?: ((e: PointerEvent, itemId: number) => void) | undefined
}> = ({ bounds, itemId, zIndex, onPointerDown }) => {
  const handlePointerDown = (e: PointerEvent) => {
    onPointerDown?.(e, itemId)
  }
  return (
    <HitArea
      bounds={bounds}
      zIndex={zIndex}
      onPointerDown={handlePointerDown}
    />
  )
}
