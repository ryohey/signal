import { SongStore } from "@signal-app/core"
import { SoundFontSynth } from "@signal-app/player"

// App-wide service instances. Classes keep taking their dependencies through
// constructors; this module is the single place that wires them together.
export const songStore = new SongStore()

const audioContext = new (window.AudioContext || window.webkitAudioContext)()

export const synth = new SoundFontSynth(audioContext)
export const metronomeSynth = new SoundFontSynth(audioContext)
