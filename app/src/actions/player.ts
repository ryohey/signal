import { Measure } from "@signal-app/core"
import { usePianoRollTickScroll } from "../features/piano-roll/hooks/usePianoRoll"
import { usePlayer, usePlayerPosition } from "../hooks/usePlayer"
import { useSongCallback } from "../hooks/useSongCallback"

export const useStop = () => {
  const { setScrollLeftInTicks } = usePianoRollTickScroll()
  const { stop, setPosition } = usePlayer()

  return () => {
    stop()
    setPosition(0)
    setScrollLeftInTicks(0)
  }
}

export const useRewindOneBar = () => {
  const { scrollLeftTicks, setScrollLeftInTicks } = usePianoRollTickScroll()
  const { setPosition } = usePlayer()
  const position = usePlayerPosition()

  const getPreviousMeasureTick = useSongCallback((song, position: number) =>
    Measure.getPreviousMeasureTick(song.measures, position, song.timebase),
  )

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
  const { transform, scrollLeft, canvasWidth, setScrollLeftInPixels } =
    usePianoRollTickScroll()
  const { setPosition } = usePlayer()
  const position = usePlayerPosition()

  const getNextMeasureTick = useSongCallback((song, position: number) =>
    Measure.getNextMeasureTick(song.measures, position, song.timebase),
  )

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
