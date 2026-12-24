/**
 * A stretch of the song that is heard from startTime to endTime.
 * Times are in milliseconds on the clock of performance.now().
 */
export interface PlaybackSegment {
  readonly startTime: number
  readonly endTime: number
  readonly startTick: number
  readonly endTick: number
}

/**
 * Which part of the song is heard when, in the order it is heard.
 * Loops, seeks and tempo changes all appear as plain segments, so a reader
 * does not need to know about them. Never empty.
 */
export type PlaybackTimeline = readonly [
  PlaybackSegment,
  ...(readonly PlaybackSegment[]),
]

/** A timeline that stays at the tick until another segment starts. */
export const timelineAt = (tick: number): PlaybackTimeline => [
  {
    startTime: Number.NEGATIVE_INFINITY,
    endTime: Number.NEGATIVE_INFINITY,
    startTick: tick,
    endTick: tick,
  },
]

/** Adds a segment and drops the ones that are over before keepAfter. */
export const appendSegment = (
  timeline: PlaybackTimeline,
  segment: PlaybackSegment,
  keepAfter: number,
): PlaybackTimeline => {
  const [first, ...rest] = [...timeline, segment].filter(
    (_, i, segments) =>
      i === segments.length - 1 || segments[i + 1].startTime > keepAfter,
  )
  return [first, ...rest]
}

/**
 * The tick that is heard at the time. It is not rounded.
 * Between two segments it stays at the end of the earlier one.
 */
export const getTickAtTime = (
  timeline: PlaybackTimeline,
  time: number,
): number => {
  const segment = timeline.findLast((s) => s.startTime <= time) ?? timeline[0]
  const { startTime, endTime, startTick, endTick } = segment

  if (time >= endTime) {
    return endTick
  }
  if (time <= startTime) {
    return startTick
  }
  return (
    startTick +
    ((endTick - startTick) * (time - startTime)) / (endTime - startTime)
  )
}
