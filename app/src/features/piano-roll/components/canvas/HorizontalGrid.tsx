import { GLNode, usePixelRatio, useTransform } from "@ryohey/webgl-react"
import type { Rect } from "@signal-app/geometry"
import type { vec4 } from "gl-matrix"
import type { FC } from "react"
import { HorizontalGridShader as LegacyHorizontalGridShader } from "./legacy/HorizontalGridShader"
import { HorizontalGridShader } from "./shaders/HorizontalGridShader"

export interface HorizontalGridProps {
  rect: Rect
  color: vec4
  highlightedColor: vec4
  laneColors: Float32Array // 12 colors x 4 rgba
  height: number
  zIndex?: number
}

export const HorizontalGrid: FC<HorizontalGridProps> = ({
  rect,
  color,
  highlightedColor,
  laneColors,
  height,
  zIndex = 0,
}) => {
  const projectionMatrix = useTransform()
  const pixelRatio = usePixelRatio()

  return (
    <GLNode
      shader={HorizontalGridShader}
      shaderFallback={LegacyHorizontalGridShader}
      uniforms={{
        projectionMatrix,
        pixelRatio,
        color,
        highlightedColor,
        laneColors,
        height,
      }}
      buffer={rect}
      zIndex={zIndex}
    />
  )
}
