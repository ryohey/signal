import { Measure } from "@signal-app/core"
import { usePianoRollTickScroll } from "../features/piano-roll/hooks/usePianoRoll"
import { usePlayer } from "../hooks/usePlayer"
import { useSong } from "../hooks/useSong"

export const useStop = () => {
  "use memo"
  const { setScrollLeftInTicks } = usePianoRollTickScroll()
  const { stop, setPosition } = usePlayer()

  return () => {
    stop()
    setPosition(0)
    setScrollLeftInTicks(0)
  }
}

export const useRewindOneBar = () => {
  "use memo"
  const { measures, timebase } = useSong()
  const { scrollLeftTicks, setScrollLeftInTicks } = usePianoRollTickScroll()
  const { position, setPosition } = usePlayer()

  const getPreviousMeasureTick = (position: number) =>
    Measure.getPreviousMeasureTick(measures, position, timebase)

  return () => {
    const tick = getPreviousMeasureTick(position)
    setPosition(tick)

    // make sure player doesn't move out of sight to the left
    if (tick < scrollLeftTicks) {
      setScrollLeftInTicks(tick)
    }
  }
}

export const useFastForwardOneBar = () => {
  "use memo"
  const { transform, scrollLeft, canvasWidth, setScrollLeftInPixels } =
    usePianoRollTickScroll()
  const { measures, timebase } = useSong()
  const { position, setPosition } = usePlayer()

  const getNextMeasureTick = (position: number) =>
    Measure.getNextMeasureTick(measures, position, timebase)

  return () => {
    const tick = getNextMeasureTick(position)
    setPosition(tick)

    // make sure player doesn't move out of sight to the right
    const x = transform.getX(tick)
    const screenX = x - scrollLeft
    if (screenX > canvasWidth * 0.7) {
      setScrollLeftInPixels(x - canvasWidth * 0.7)
    }
  }
}
