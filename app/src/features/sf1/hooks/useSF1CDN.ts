import { useState } from "react"
import { sf1Client, sf1InstrumentLoader } from "../../../services/services"
import {
  getSF1Mirrors,
  loadSF1CDN,
  type SF1CDN,
  saveSF1CDN,
} from "../../../services/sf1Settings"

/** The setting where sf1 instruments are downloaded from */
export const useSF1CDN = () => {
  const [cdn, setCDN] = useState(loadSF1CDN)

  return {
    cdn,
    setCDN(cdn: SF1CDN) {
      setCDN(cdn)
      saveSF1CDN(cdn)
      sf1Client.mirrors = getSF1Mirrors(cdn)
      // The song may have instruments that the previous one did not deliver
      sf1InstrumentLoader.retry()
    },
  }
}
