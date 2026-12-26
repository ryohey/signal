import type { SF1Instrument, SF1SoundFont } from "@signal-app/sf1"
import { sf1Client } from "../../../services/services"
import { useLoad } from "./useLoad"

export const useSF1SoundFonts = () =>
  useLoad<SF1SoundFont[]>("sf1 SoundFonts", (_, signal) =>
    sf1Client.getSoundFonts(signal),
  )

export const useSF1Instruments = (soundFont: SF1SoundFont | undefined) =>
  useLoad<SF1Instrument[]>(soundFont?.packageVersion, (version, signal) =>
    sf1Client.getInstruments(version, signal),
  )
