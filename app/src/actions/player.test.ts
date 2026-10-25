import { emptySong } from "@signal-app/core"
import { describe, expect, it, vi } from "vitest"
import { fastForwardOneBar, rewindOneBar, stop } from "./player"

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
