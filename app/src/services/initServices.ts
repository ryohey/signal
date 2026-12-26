import { isRunningInElectron } from "@signal-app/core"
import { SoundFont } from "@signal-app/player"
import { registerReactions } from "./reactions"
import {
  autoSaveService,
  bluetoothMIDIDeviceStore,
  metronomeSynth,
  sf1InstrumentLoader,
  synth,
} from "./services"

// Starts the app-wide services. Called once when the app starts.
export async function initServices() {
  registerReactions()
  await synth.setup()
  setupMetronomeSynth()
  sf1InstrumentLoader.start()
  autoSaveService.startAutoSave()
  bluetoothMIDIDeviceStore.autoConnect()
}

async function setupMetronomeSynth() {
  const data = await loadMetronomeSoundFontData()
  await metronomeSynth.loadSoundFont(await SoundFont.load(data))
}

async function loadMetronomeSoundFontData() {
  if (isRunningInElectron()) {
    return await window.electronAPI.readFile(
      "./assets/soundfonts/A320U_drums.sf2",
    )
  }
  const soundFontURL =
    "https://cdn.jsdelivr.net/gh/ryohey/signal@6959f35/public/A320U_drums.sf2"
  const response = await fetch(soundFontURL)
  const data = await response.arrayBuffer()
  return data
}
