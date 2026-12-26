import { Measure } from "@signal-app/core"
import { useSongSelector } from "../../../hooks/useSongSelector"
import { useTickScroll } from "../../../hooks/useTickScroll"

export interface RulerIncompleteMeasure {
  x: number
  width: number
}

export function useIncompleteMeasures(): RulerIncompleteMeasure[] {
  const measures = useSongSelector((song) => song.measures)
  const timebase = useSongSelector((song) => song.timebase)
  const { transform, tickRange } = useTickScroll()

  return Measure.getIncompleteMeasures(measures, timebase)
    .filter((m) => m.tick < tickRange[1] && m.endTick > tickRange[0])
    .map((m) => {
      const x = transform.getX(m.tick)
      return { x, width: transform.getX(m.endTick) - x }
    })
}
