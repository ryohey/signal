import { useTheme } from "@emotion/react"
import Color from "color"
import { colorToVec4, enhanceContrast } from "../../../gl/color"

export function useVelocityColor() {
  const theme = useTheme()
  const baseColor = Color(theme.themeColor)

  return {
    strokeColor: colorToVec4(
      enhanceContrast(baseColor, theme.isLightContent, 0.3),
    ),
    activeColor: colorToVec4(baseColor),
    selectedColor: colorToVec4(baseColor.lighten(0.7)),
  }
}
