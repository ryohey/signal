import { useTheme } from "@emotion/react"
import { trackColorToCSSColor } from "@signal-app/core"
import Color from "color"
import type { VerticalTrack } from "../entities/VerticalTrack"

export interface VerticalNoteColors {
  readonly whiteKey: string
  readonly blackKey: string
  readonly playing: string
}

// Tracks without a color of their own still have to differ from each other, to
// tell the hands apart. These are turns of the hue of the theme color.
const HUES = [0, -90, 150, 60, -150, 110]

export function useVerticalNoteColors() {
  const theme = useTheme()

  return (track: VerticalTrack, index: number): VerticalNoteColors => {
    const color =
      track.color !== undefined
        ? Color(trackColorToCSSColor(track.color)).alpha(1)
        : Color(theme.themeColor).rotate(HUES[index % HUES.length])
    return {
      whiteKey: color.string(),
      blackKey: color.darken(0.2).string(),
      playing: color.lighten(0.25).string(),
    }
  }
}
