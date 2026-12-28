import { getFactorySoundFontUrls, isRunningInElectron } from "@signal-app/core"
import { SoundFont } from "@signal-app/player"
import { registerReactions } from "./reactions"
import {
  autoSaveService,
  bluetoothMIDIDeviceStore,
  metronomeSynth,
  synth,
} from "./services"

// Starts the app-wide services. Called once when the app starts.
export async function initServices() {
  registerReactions()
  await synth.setup()
  setupMetronomeSynth()
  autoSaveService.startAutoSave()
  bluetoothMIDIDeviceStore.autoConnect()
}

async function setupMetronomeSynth() {
  try {
    await metronomeSynth.loadSoundFont(await loadMetronomeSoundFont())
  } catch (e) {
    // The app works without the metronome
    console.error(e)
  }
}

async function loadMetronomeSoundFont() {
  if (isRunningInElectron()) {
    return await SoundFont.load(
      await window.electronAPI.readFile("./assets/soundfonts/A320U_drums.sf2"),
    )
  }
  return await SoundFont.loadFromURLs(
    getFactorySoundFontUrls("A320U_drums.sf2"),
  )
}
