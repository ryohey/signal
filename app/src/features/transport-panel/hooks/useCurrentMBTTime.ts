import { Measure } from "@signal-app/core"
import { usePlayerPosition } from "../../../hooks/usePlayer"
import { useSongSelector } from "../../../hooks/useSongSelector"

export function useCurrentMBTTime() {
  const measures = useSongSelector((song) => song.measures)
  const timebase = useSongSelector((song) => song.timebase)
  const position = usePlayerPosition()
  return Measure.getMBTString(measures, position, timebase)
}
