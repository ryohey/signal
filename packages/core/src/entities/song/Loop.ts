import type { Range } from "../geometry/Range"

/** The part of a song that is repeated, in ticks. `begin <= end` always holds. */
export interface Loop {
  readonly begin: number
  readonly end: number
}

export namespace Loop {
  /** Moves the start. An end before it moves along. */
  export const withBegin = (loop: Loop | null, tick: number): Loop => ({
    begin: tick,
    end: Math.max(tick, loop?.end ?? tick),
  })

  /** Moves the end. A start after it moves along. */
  export const withEnd = (loop: Loop | null, tick: number): Loop => ({
    begin: Math.min(tick, loop?.begin ?? tick),
    end: tick,
  })

  /** Follows the music when time is inserted at `tick`. */
  export const insertTime = (
    { begin, end }: Loop,
    tick: number,
    duration: number,
  ): Loop => {
    const newBegin = begin >= tick ? begin + duration : begin
    // A loop that ends at `tick` does not contain what comes after it
    const newEnd = end > tick ? end + duration : end
    return { begin: newBegin, end: Math.max(newBegin, newEnd) }
  }

  /** Follows the music when the range is cut out. Null if nothing is left. */
  export const deleteTime = (
    { begin, end }: Loop,
    [start, rangeEnd]: Range,
  ): Loop | null => {
    const move = (tick: number) =>
      tick <= start ? tick : Math.max(start, tick - (rangeEnd - start))
    const newLoop = { begin: move(begin), end: move(end) }
    return begin < end && newLoop.begin === newLoop.end ? null : newLoop
  }
}
