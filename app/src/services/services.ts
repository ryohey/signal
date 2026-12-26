import {
  BluetoothMIDIDeviceStore,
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
import { MIDIMonitor } from "./MIDIMonitor"
import { MIDIRecorder } from "./MIDIRecorder"
import { createPlaybackTimer } from "./playbackTimer"
import { SF1InstrumentLoader } from "./SF1InstrumentLoader"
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

export const sf1Client = new SF1Client()

export const sf1InstrumentLoader = new SF1InstrumentLoader(
  songStore,
  sf1Client,
  synth,
  player,
)

export const instrumentPreviewer = new InstrumentPreviewer(
  audioContext,
  () => synth.systemParameters,
)

export const autoSaveService = new AutoSaveService(songStore)
