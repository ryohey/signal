/** biome-ignore-all lint/suspicious/noExplicitAny: ignore in test */
import { emptySong } from "@signal-app/core"
import { act, renderHook } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { songStore } from "../../../services/services"
import { usePanSlider } from "./usePanSlider"

// Mock dependencies that don't need real implementation
vi.mock("../../../hooks/useHistory", () => ({
  useHistory: () => ({
    pushHistory: vi.fn(),
  }),
}))

const sendEventMock = vi.fn()
vi.mock("../../../hooks/usePlayer", () => ({
  usePlayer: () => ({
    sendEvent: sendEventMock,
    getPosition: () => 0,
  }),
  usePlayerPosition: () => 0,
}))

// Mock usePianoRoll to return the track from the shared mock store
vi.mock("./usePianoRoll", () => ({
  usePianoRoll: () => ({
    get selectedTrack() {
      return songStore.song.tracks?.find((track: any) => track.id === 1)
    },
    selectedTrackId: 1,
  }),
}))

describe("usePanSlider", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    songStore.song = emptySong()
  })

  it("returns correct default value", () => {
    const { result } = renderHook(() => usePanSlider())

    expect(result.current.value).toBe(64) // PAN_CENTER
    expect(result.current.defaultValue).toBe(64)
  })

  it("setValue updates the actual value returned by the hook", () => {
    const { result } = renderHook(() => usePanSlider())

    // Initially should be default value
    expect(result.current.value).toBe(64)

    // Set a new value
    act(() => {
      result.current.setValue(100)
    })

    // The value should be updated through the real store
    expect(result.current.value).toBe(100)
  })

  it("setValue calls sendEvent when channel is set", () => {
    const { result } = renderHook(() => usePanSlider())

    act(() => {
      result.current.setValue(80)
    })

    expect(sendEventMock).toHaveBeenCalledWith({
      type: "channel",
      subtype: "controller",
      deltaTime: 0,
      channel: 0,
      controllerType: 10,
      value: 80,
    })
  })

  it("provides onPointerDown and onPointerUp callbacks", () => {
    const { result } = renderHook(() => usePanSlider())

    expect(typeof result.current.onPointerDown).toBe("function")
    expect(typeof result.current.onPointerUp).toBe("function")
  })
})
