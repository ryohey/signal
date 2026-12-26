import { useEffect, useEffectEvent } from "react"
import type { SF1LoadFailure } from "../../../services/SF1InstrumentLoader"
import { sf1InstrumentLoader } from "../../../services/services"

/** Calls back when instruments of the song can't be loaded */
export const useSF1LoadFailure = (
  callback: (failures: readonly SF1LoadFailure[]) => void,
) => {
  const onFailed = useEffectEvent(callback)
  useEffect(
    () => sf1InstrumentLoader.onFailed.subscribe((e) => onFailed(e)),
    [],
  )
}
