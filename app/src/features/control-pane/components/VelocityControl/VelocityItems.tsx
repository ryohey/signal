import { GLFallback, GLNode, HitArea, useTransform } from "@ryohey/webgl-react"
import type { Rect } from "@signal-app/geometry"
import type { VelocityItem } from "@signal-app/velocity-editor"
import type { FC } from "react"
import { useTickScroll } from "../../../../hooks/useTickScroll"
import { usePianoRoll } from "../../../piano-roll/hooks/usePianoRoll"
import type { VelocityTransform } from "../../entities/VelocityTransform"
import { useVelocityColor } from "../../hooks/useVelocityColor"
import { useVelocityItems } from "../../hooks/useVelocityItems"
import { LegacyVelocityItems } from "./LegacyVelocityItems"
import { type IVelocityData, VelocityShader } from "./VelocityShader"

export interface VelocityItemsProps {
  velocityTransform: VelocityTransform
  onPointerDown: (e: PointerEvent, noteId: number) => void
  zIndex?: number
}

const itemWidth = 5

export const VelocityItems: FC<VelocityItemsProps> = ({
  velocityTransform,
  onPointerDown,
  ...props
}) => {
  const velocityItems = useVelocityItems()
  const { transform } = useTickScroll()
  const { selectedNoteIds } = usePianoRoll()

  const transformEvent = (item: VelocityItem) => {
    const x = transform.getX(item.tick)
    return {
      id: item.id,
      x,
      y: velocityTransform.getY(item.velocity),
      width: itemWidth,
      height: velocityTransform.getHeight(item.velocity),
      isSelected: selectedNoteIds.includes(item.id),
    }
  }

  const items = velocityItems.map(transformEvent)

  return (
    <>
      <GLFallback
        component={_VelocityItems}
        fallback={LegacyVelocityItems}
        rects={items}
        {...props}
      />
      {items.map((rect) => (
        <VelocityHitArea
          key={rect.id}
          rect={rect}
          height={velocityTransform.maxHeight}
          zIndex={props.zIndex || 0}
          onPointerDown={onPointerDown}
        />
      ))}
    </>
  )
}

const _VelocityItems: FC<{
  rects: (Rect & IVelocityData)[]
  zIndex?: number
}> = ({ rects, zIndex = 0 }) => {
  "use memo"
  const projectionMatrix = useTransform()
  const { strokeColor, activeColor, selectedColor } = useVelocityColor()

  return (
    <GLNode
      shader={VelocityShader}
      uniforms={{
        projectionMatrix,
        strokeColor,
        activeColor,
        selectedColor,
      }}
      buffer={rects}
      zIndex={zIndex}
    />
  )
}

const VelocityHitArea = ({
  rect,
  height,
  zIndex,
  onPointerDown,
}: {
  rect: Rect & { id: number }
  height: number
  zIndex: number
  onPointerDown: (e: PointerEvent, noteId: number) => void
}) => {
  const handlePointerDown = (e: PointerEvent) => {
    e.stopPropagation()
    onPointerDown(e, rect.id)
  }
  const bounds = {
    x: rect.x,
    y: 0,
    width: rect.width,
    height: height,
  }
  return (
    <HitArea
      bounds={bounds}
      zIndex={zIndex}
      onPointerDown={handlePointerDown}
    />
  )
}
