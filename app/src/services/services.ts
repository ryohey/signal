import {
  BluetoothMIDIDeviceStore,
  isRunningInElectron,
  MIDIDeviceStore,
  MIDIInput,
  SongStore,
} from "@signal-app/core"
import { InstrumentPreviewer, Player, SoundFontSynth } from "@signal-app/player"
import { SF1Client } from "@signal-app/sf1"
import { EventSource } from "../player/EventSource"
import { AutoSaveService } from "./AutoSaveService"
import { createAudioContext } from "./audioContext"
import { GroupOutput } from "./GroupOutput"
import {
  FileInstrumentCache,
  IndexedDBInstrumentCache,
  type InstrumentCache,
} from "./InstrumentCache"
import { MIDIMonitor } from "./MIDIMonitor"
import { MIDIRecorder } from "./MIDIRecorder"
import { createPlaybackTimer } from "./playbackTimer"
import { SF1InstrumentFiles } from "./SF1InstrumentFiles"
import { SF1InstrumentLoader } from "./SF1InstrumentLoader"
import { getSF1Mirrors, loadSF1CDN } from "./sf1Settings"
import { loadSynthesizerParameters } from "./synthesizerSettings"

// App-wide service instances. Classes keep taking their dependencies through
// constructors; this module is the single place that wires them together.
export const songStore = new SongStore()

// The rate picked in the settings, or null for the device rate. It only
// changes with a reload, since a running AudioContext can't change its rate.
const { context: audioContext, sampleRate } = createAudioContext()
export const chosenSampleRate = sampleRate

export const synth = new SoundFontSynth(audioContext)
synth.setSystemParameters(loadSynthesizerParameters())
export const metronomeSynth = new SoundFontSynth(audioContext)

export const synthGroup = new GroupOutput(metronomeSynth)
synthGroup.outputs.push({ synth, isEnabled: true })

export const player = new Player(
  synthGroup,
  new EventSource(songStore),
  createPlaybackTimer(),
)

export const midiDeviceStore = new MIDIDeviceStore()

export const midiInput = new MIDIInput(midiDeviceStore)

export const bluetoothMIDIDeviceStore = new BluetoothMIDIDeviceStore(midiInput)

export const midiRecorder = new MIDIRecorder(
  songStore,
  player,
  midiDeviceStore,
  midiInput,
)

export const midiMonitor = new MIDIMonitor(player, midiDeviceStore)
midiInput.on("midiMessage", (e) => {
  midiMonitor.onMessage(e)
})

export const sf1Client = new SF1Client({ mirrors: getSF1Mirrors(loadSF1CDN()) })

export const instrumentCache: InstrumentCache = isRunningInElectron()
  ? new FileInstrumentCache()
  : new IndexedDBInstrumentCache()

export const sf1InstrumentFiles = new SF1InstrumentFiles(
  sf1Client,
  instrumentCache,
)

export const sf1InstrumentLoader = new SF1InstrumentLoader(
  songStore,
  sf1InstrumentFiles,
  synth,
  player,
)

export const instrumentPreviewer = new InstrumentPreviewer(
  audioContext,
  () => synth.systemParameters,
)

export const autoSaveService = new AutoSaveService(songStore)
