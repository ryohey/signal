import { emptySong } from "@signal-app/core"
import { act, render, screen } from "@testing-library/react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { Layout } from "../Constants"
import { player, songStore, synthGroup } from "../services/services"
import { PlaybackCursor } from "./PlaybackCursor"

const shownTick = () => {
  const { transform } = screen.getByTestId("playback-cursor").style
  const x = Number(/translateX\((.*)px\)/.exec(transform)?.[1])
  return x / Layout.pixelsPerTick
}

describe("PlaybackCursor", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    songStore.song = emptySong()
    player.position = 0
  })

  afterEach(() => {
    act(() => {
      player.stop()
      vi.advanceTimersByTime(100)
    })
    vi.useRealTimers()
  })

  it("follows the position while stopped", () => {
    render(<PlaybackCursor width={500} height={100} />)
    expect(shownTick()).toBe(0)
    act(() => {
      player.position = 960
    })
    expect(shownTick()).toBe(960)
  })

  it("moves in every frame to the tick that is heard", () => {
    vi.spyOn(synthGroup, "activate").mockImplementation(() => {})
    render(<PlaybackCursor width={500} height={100} />)
    act(() => player.play())

    // the first timer runs 50 ms after play(), then 0.96 ticks are 1 ms
    act(() => {
      vi.advanceTimersByTime(1050)
    })
    const before = shownTick()
    expect(Math.abs(before - 960)).toBeLessThan(30)

    act(() => {
      vi.advanceTimersByTime(20)
    })
    expect(shownTick()).toBeGreaterThan(before)
  })
})
