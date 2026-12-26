import { MIDIDeviceStore } from "@signal-app/core"
import { act, renderHook } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { useMIDIDevice } from "./useMIDIDevice"

vi.mock("../../../hooks/usePlayer", () => ({ usePlayer: vi.fn() }))
vi.mock("../../../services/services", () => ({
  midiDeviceStore: new MIDIDeviceStore(),
  midiInput: { connect: () => {} },
}))

const port = (id: string) => ({ id, name: id, state: "connected" })

describe("useMIDIDevice", () => {
  afterEach(() => {
    Reflect.deleteProperty(navigator, "requestMIDIAccess")
  })

  it("lists the devices that are already connected, and later changes", async () => {
    const access = {
      inputs: new Map(),
      outputs: new Map([["synth", port("synth")]]),
      onstatechange: null as (() => void) | null,
    }
    Object.defineProperty(navigator, "requestMIDIAccess", {
      configurable: true,
      value: async () => access,
    })
    const { result } = renderHook(() => useMIDIDevice())

    await act(() => result.current.initMIDIDevice())
    expect(result.current.inputDevices).toEqual([])
    expect(result.current.outputDevices.map((d) => d.name)).toEqual([
      "Signal Factory Sound",
      "synth",
    ])

    access.inputs.set("keyboard", port("keyboard"))
    act(() => access.onstatechange?.())
    expect(result.current.inputDevices.map((d) => d.name)).toEqual(["keyboard"])
  })
})
