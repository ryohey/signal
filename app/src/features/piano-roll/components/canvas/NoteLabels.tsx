import { useTheme } from "@emotion/react"
import { GLNode, useTransform } from "@ryohey/webgl-react"
import type { Rect } from "@signal-app/geometry"
import Color from "color"
import type { FC } from "react"
import fontAtlas from "../../../../assets/font-atlas.png"
import { colorToVec4 } from "../../../../gl/color"
import { useTexture } from "../../hooks/useTexture"
import { NoteLabelShader as LegacyNoteLabelShader } from "./legacy/NoteLabelShader"
import { type INoteLabelData, NoteLabelShader } from "./shaders/NoteLabelShader"

export interface NoteLabelProps {
  rects: (Rect & INoteLabelData)[]
  zIndex?: number
}

export const NoteLabels: FC<NoteLabelProps> = ({ rects, zIndex = 0 }) => {
  const texture = useTexture(fontAtlas)
  const projectionMatrix = useTransform()

  const theme = useTheme()
  const color = colorToVec4(Color(theme.onSurfaceColor))
  const selectedColor = theme.isLightContent
    ? colorToVec4(Color(theme.backgroundColor))
    : colorToVec4(Color(theme.textColor))

  if (!texture) {
    return null
  }

  return (
    <GLNode
      shader={NoteLabelShader}
      shaderFallback={LegacyNoteLabelShader}
      buffer={rects}
      zIndex={zIndex}
      uniforms={{
        u_font: texture,
        projectionMatrix,
        color,
        selectedColor,
      }}
    />
  )
}
