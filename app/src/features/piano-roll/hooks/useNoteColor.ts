import { useTheme } from "@emotion/react"
import { trackColorToCSSColor } from "@signal-app/core"
import Color from "color"
import { colorToVec4, enhanceContrast } from "../../../gl/color"
import { useTrackSelector } from "../../../hooks/useTrackSelector"
import { usePianoRoll } from "./usePianoRoll"

export function useNoteColor() {
  const { selectedTrackId } = usePianoRoll()
  const trackColor = useTrackSelector(selectedTrackId, (track) => track.color)
  const theme = useTheme()

  const baseColor = Color(
    trackColor !== undefined
      ? trackColorToCSSColor(trackColor)
      : theme.themeColor,
  )

  return {
    baseColor, // for LegacyNotes
    backgroundColor: Color(theme.backgroundColor), // for LegacyNotes
    selectedColor: colorToVec4(baseColor.lighten(0.7)),
    borderColor: colorToVec4(
      enhanceContrast(baseColor, theme.isLightContent, 0.3),
    ),
    inactiveColor: colorToVec4(Color(theme.backgroundColor)),
    activeColor: colorToVec4(baseColor),
  }
}
