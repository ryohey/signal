import type { StartTimer } from "@signal-app/player"
import PlaybackTimerWorker from "./playbackTimer.worker?worker&inline"

// Browsers run the timers of a hidden page only once a second or less, which is
// too late to send MIDI messages in time. The timers of a worker keep running.
//
// Returns undefined where there are no workers, as in tests.
export const createPlaybackTimer = (): StartTimer | undefined => {
  if (typeof Worker === "undefined") {
    return undefined
  }
  // Started before the first playback, so that playing does not wait for it
  const worker = new PlaybackTimerWorker()

  return (callback, interval) => {
    worker.onmessage = callback
    worker.postMessage(interval)

    return () => {
      worker.onmessage = null
      worker.postMessage(null)
    }
  }
}
