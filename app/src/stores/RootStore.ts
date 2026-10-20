import { SoundFont } from "@signal-app/player"
import { isRunningInElectron } from "../helpers/platform"
import { registerReactions } from "../services/reactions"
import {
  autoSaveService,
  bluetoothMIDIDeviceStore,
  metronomeSynth,
  midiDeviceStore,
  midiInput,
  midiMonitor,
  midiRecorder,
  player,
  songStore,
  synth,
  synthGroup,
} from "../services/services"

export default class RootStore {
  readonly songStore = songStore
  readonly midiDeviceStore = midiDeviceStore
  readonly player = player
  readonly synth = synth
  readonly metronomeSynth = metronomeSynth
  readonly synthGroup = synthGroup
  readonly midiInput = midiInput
  readonly midiRecorder = midiRecorder
  readonly midiMonitor = midiMonitor
  readonly bluetoothMIDIDeviceStore = bluetoothMIDIDeviceStore
  readonly autoSaveService = autoSaveService

  constructor() {
    registerReactions()
  }

  async init() {
    await this.synth.setup()
    this.setupMetronomeSynth()
    this.autoSaveService.startAutoSave()
    this.bluetoothMIDIDeviceStore.autoConnect()
  }

  private async setupMetronomeSynth() {
    const data = await loadMetronomeSoundFontData()
    await this.metronomeSynth.loadSoundFont(await SoundFont.load(data))
  }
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
