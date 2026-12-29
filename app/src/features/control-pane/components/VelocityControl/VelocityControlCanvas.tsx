import { useTheme } from "@emotion/react"
import { Transform } from "@ryohey/webgl-react"
import type { FC } from "react"
import { GLCanvas } from "../../../../components/GLCanvas/GLCanvas"
import { Beats } from "../../../../components/GLNodes/Beats"
import { PlaybackCursor } from "../../../../components/PlaybackCursor"
import { matrixFromTranslation } from "../../../../helpers/matrix"
import { useBeats } from "../../../../hooks/useBeats"
import { useTickScroll } from "../../../../hooks/useTickScroll"
import { VelocityTransform } from "../../entities/VelocityTransform"
import { useDragVelocityGesture } from "../../gestures/useDragVelocityGesture"
import { useVelocityPaintGesture } from "../../gestures/useVelocityPaintGesture"
import { VelocityItems } from "./VelocityItems"

export const VelocityControlCanvas: FC<{ width: number; height: number }> = ({
  width,
  height,
}) => {
  const beats = useBeats()
  const { scrollLeft } = useTickScroll()
  const theme = useTheme()
  const velocityTransform = new VelocityTransform(height)
  const velocityPaintGesture = useVelocityPaintGesture(velocityTransform)
  const dragVelocityGesture = useDragVelocityGesture(velocityTransform)
  const scrollXMatrix = matrixFromTranslation(-scrollLeft, 0)

  return (
    <div style={{ position: "relative", width, height }}>
      <GLCanvas
        width={width}
        height={height}
        style={{
          backgroundColor: theme.editorBackgroundColor,
        }}
        onPointerDown={velocityPaintGesture}
      >
        <Transform matrix={scrollXMatrix}>
          <VelocityItems
            onPointerDown={dragVelocityGesture}
            velocityTransform={velocityTransform}
            zIndex={1}
          />
          <Beats height={height} beats={beats} zIndex={2} />
        </Transform>
      </GLCanvas>
      <PlaybackCursor width={width} height={height} />
    </div>
  )
}
