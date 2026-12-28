import { HitArea } from "@ryohey/webgl-react"
import { Rect } from "@signal-app/geometry"
import type { FC } from "react"
import { useTickScroll } from "../../../../hooks/useTickScroll"
import { LineGraphItems } from "../../../control-pane/components/LineGraph/LineGraphItems"
import { transformEvents } from "../../helpers/transformEvents"
import { useChangeTempo } from "../../hooks/useChangeTempo"
import { useDragSelectionGesture } from "../../hooks/useDragSelectionGesture"
import { useTempoEditor, useTempoTool } from "../../hooks/useTempoEditor"
import { useTempoItems } from "../../hooks/useTempoItems"
import { useTempoTransform } from "../../hooks/useTempoTransform"
import type { TempoGraphItem } from "../TempoGraphItem"

const CIRCLE_RADIUS = 4

export interface TempoItemsProps {
  width: number
  zIndex: number
}

export const TempoItems: FC<TempoItemsProps> = ({ width, zIndex }) => {
  const { selectedEventIds } = useTempoEditor()
  const tool = useTempoTool()
  const tempoItems = useTempoItems()
  const { transform } = useTempoTransform()
  const { scrollLeft, contentWidth } = useTickScroll()
  const dragSelectionGesture = useDragSelectionGesture()
  const changeTempo = useChangeTempo()

  const items = transformEvents(tempoItems, transform, contentWidth)

  // draggable hit areas for each tempo changes
  const controlPoints = items.map((p) => ({
    ...Rect.fromPointWithSize(p.bounds, CIRCLE_RADIUS * 2),
    id: p.id,
    original: p,
  }))

  const handlePointerDownItem = (e: PointerEvent, itemId: number) => {
    if (tool !== "selection") {
      return
    }
    e.stopPropagation()
    dragSelectionGesture(e, itemId)
  }

  const handleWheelItem = (e: WheelEvent, item: TempoGraphItem) => {
    // Shift + wheel scrolls the graph horizontally
    if (e.shiftKey) {
      return
    }
    const event = items.filter((ev) => ev.id === item.id)[0]
    const movement = e.deltaY > 0 ? -1 : 1
    changeTempo(event.id, Math.max(1, Math.floor(event.bpm + movement)))
  }

  return (
    <>
      <LineGraphItems
        width={width}
        items={items.map((i) => ({ ...i.bounds, id: i.id }))}
        selectedEventIds={selectedEventIds}
        controlPoints={controlPoints}
        scrollLeft={scrollLeft}
        lineWidth={2}
        zIndex={zIndex}
        onPointerDownItem={handlePointerDownItem}
      />
      {/* Wheel hit area */}
      {items.map((item) => (
        <TempoItemWheelArea
          key={item.id}
          bounds={item.bounds}
          item={item}
          zIndex={zIndex}
          onWheel={handleWheelItem}
        />
      ))}
    </>
  )
}

const TempoItemWheelArea: FC<{
  bounds: Rect
  item: TempoGraphItem
  zIndex: number
  onWheel: (e: WheelEvent, item: TempoGraphItem) => void
}> = ({ bounds, item, zIndex, onWheel }) => {
  const handleWheel = (e: WheelEvent) => {
    onWheel(e, item)
  }
  const hitBounds = {
    x: bounds.x,
    y: 0,
    width: bounds.width,
    height: Number.MAX_SAFE_INTEGER, // full height
  }
  return <HitArea bounds={hitBounds} zIndex={zIndex} onWheel={handleWheel} />
}
