import { emptySong } from "@signal-app/core"
import { Player, timelineAt } from "@signal-app/player"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  fastForwardOneBar,
  pauseForSeek,
  playOrPause,
  rewindOneBar,
  stop,
} from "./player"

describe("stop", () => {
  it("stops the player and rewinds to the beginning", () => {
    const player = { stop: vi.fn(), position: 960 }
    stop({ player })
    expect(player.stop).toHaveBeenCalled()
    expect(player.position).toBe(0)
  })
})

describe("rewindOneBar / fastForwardOneBar", () => {
  // 4/4 with the default timebase
  const songStore = { song: emptySong() }
  const barLength = songStore.song.timebase * 4

  it("moves to the next bar", () => {
    const player = { position: barLength + 10 }
    fastForwardOneBar({ player, songStore })
    expect(player.position).toBe(barLength * 2)
  })

  it("moves to the start of the current bar", () => {
    const player = { position: barLength * 2 + songStore.song.timebase + 10 }
    rewindOneBar({ player, songStore })
    expect(player.position).toBe(barLength * 2)
  })

  it("moves to the previous bar within the first beat of a bar", () => {
    const player = { position: barLength * 2 + 10 }
    rewindOneBar({ player, songStore })
    expect(player.position).toBe(barLength)
  })
})

describe("playOrPause", () => {
  const setup = (isPlaying: boolean) => ({
    isPlaying,
    play: vi.fn(),
    stopAt: vi.fn(),
    timeline: timelineAt(480),
  })

  it("plays when stopped", () => {
    const player = setup(false)
    playOrPause({ player })
    expect(player.play).toHaveBeenCalled()
    expect(player.stopAt).not.toHaveBeenCalled()
  })

  it("stops at the tick that is heard", () => {
    const player = setup(true)
    playOrPause({ player })
    expect(player.stopAt).toHaveBeenCalledWith(480)
    expect(player.play).not.toHaveBeenCalled()
  })
})

describe("pauseForSeek", () => {
  beforeEach(() => {
    vi.useFakeTimers({
      toFake: ["setInterval", "clearInterval", "Date", "performance"],
    })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  const setup = () => {
    const player = new Player(
      { activate: () => {}, sendEvent: () => {} },
      {
        timebase: 480,
        endOfSong: 100000,
        getEvents: () => [],
        getCurrentStateEvents: () => [],
      },
    )
    // longer than the player takes to stop
    const wait = async () => {
      await vi.advanceTimersByTimeAsync(200)
    }
    return { player, wait }
  }

  it("stops during the seek and goes on from the new position", async () => {
    const { player, wait } = setup()
    player.play()
    await wait()

    const resume = pauseForSeek({ player })
    await wait()
    expect(player.isPlaying).toBe(false)

    player.position = 9600
    await wait()
    expect(player.position).toBe(9600)

    resume()
    await wait()
    expect(player.isPlaying).toBe(true)
    expect(player.position).toBeGreaterThan(9600)
    player.stop()
    await wait()
  })

  it("goes on when the seek is over before the player has stopped", async () => {
    const { player, wait } = setup()
    player.play()
    await wait()

    const resume = pauseForSeek({ player })
    player.position = 9600
    resume()
    await wait()
    expect(player.isPlaying).toBe(true)
    const { position } = player
    expect(position).toBeGreaterThan(9600)

    await wait()
    expect(player.position).toBeGreaterThan(position)
    player.stop()
    await wait()
  })

  it("does not start a player that was stopped", async () => {
    const { player, wait } = setup()
    pauseForSeek({ player })()
    await wait()
    expect(player.isPlaying).toBe(false)
  })

  it("does not pause while seeking is disabled, as during recording", async () => {
    const { player, wait } = setup()
    player.play()
    player.disableSeek = true
    pauseForSeek({ player })
    await wait()
    expect(player.isPlaying).toBe(true)
    player.stop()
    await wait()
  })
})
