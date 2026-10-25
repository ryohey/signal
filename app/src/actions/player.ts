import { Measure } from "@signal-app/core"
import { usePlayer } from "../hooks/usePlayer"
import { useSongCallback } from "../hooks/useSongCallback"

export const useStop = () => {
  const { stop, setPosition } = usePlayer()

  return () => {
    stop()
    setPosition(0)
  }
}

export const useRewindOneBar = () => {
  const { setPosition, getPosition } = usePlayer()
  const getPreviousMeasureTick = useSongCallback((song, position: number) =>
    Measure.getPreviousMeasureTick(song.measures, position, song.timebase),
  )

  return () => {
    setPosition(getPreviousMeasureTick(getPosition()))
  }
}

export const useFastForwardOneBar = () => {
  const { setPosition, getPosition } = usePlayer()
  const getNextMeasureTick = useSongCallback((song, position: number) =>
    Measure.getNextMeasureTick(song.measures, position, song.timebase),
  )

  return () => {
    setPosition(getNextMeasureTick(getPosition()))
  }
}
