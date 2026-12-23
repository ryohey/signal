import { loadSampleRate, saveSampleRate } from "./synthesizerSettings"

/**
 * An AudioContext with the rate picked in the settings, and that rate. It is
 * null for the device rate.
 */
export const createAudioContext = (): {
  context: AudioContext
  sampleRate: number | null
} => {
  const sampleRate = loadSampleRate()
  if (sampleRate === null) {
    return { context: newAudioContext(), sampleRate }
  }
  try {
    return { context: newAudioContext({ sampleRate }), sampleRate }
  } catch (e) {
    const isUnsupported =
      e instanceof DOMException && e.name === "NotSupportedError"
    if (!isUnsupported) {
      throw e
    }
    // A stored rate the browser doesn't support would otherwise break the whole app
    console.warn(`Unsupported sample rate ${sampleRate}, using default`, e)
    const context = newAudioContext()
    // Only forget the choice once the default rate actually works
    saveSampleRate(null)
    return { context, sampleRate: null }
  }
}

const newAudioContext = (options?: AudioContextOptions) =>
  new (window.AudioContext || window.webkitAudioContext)(options)
