// Repeats a message until it is told to stop. A message is the interval in
// milliseconds, or null to stop.
let interval: ReturnType<typeof setInterval> | undefined

globalThis.onmessage = ({ data }: MessageEvent<number | null>) => {
  clearInterval(interval)
  if (data !== null) {
    interval = setInterval(() => globalThis.postMessage(null), data)
  }
}
