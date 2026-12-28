import { emptySong, songToMidi } from "@signal-app/core"
import { fireEvent, render, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { DropZone } from "./DropZone"

const mocks = vi.hoisted(() => ({ setSong: vi.fn(), error: vi.fn() }))

vi.mock("dialog-hooks", () => ({ useToast: () => ({ error: mocks.error }) }))
vi.mock("../../actions", () => ({ useSetSong: () => mocks.setSong }))
vi.mock("../../hooks/useSongCallback", () => ({
  useSongCallback: () => () => true,
}))
vi.mock("../../localize/useLocalization", () => ({
  useLocalization: () => ({}),
}))

const drop = (...files: File[]) => {
  const { getByText } = render(<DropZone>content</DropZone>)
  fireEvent.drop(getByText("content"), {
    dataTransfer: {
      items: [],
      files: { length: files.length, item: (i: number) => files[i] ?? null },
    },
  })
}

const midiFile = (data: Uint8Array) => {
  const file = new File([], "song.mid", { type: "audio/midi" })
  file.arrayBuffer = async () => data.slice().buffer as ArrayBuffer
  return file
}

describe("DropZone", () => {
  beforeEach(() => vi.clearAllMocks())

  it("opens a MIDI file", async () => {
    drop(midiFile(songToMidi(emptySong())))
    await waitFor(() => expect(mocks.setSong).toHaveBeenCalledOnce())
    expect(mocks.error).not.toHaveBeenCalled()
  })

  it("shows an error and keeps the song when the file is broken", async () => {
    drop(midiFile(songToMidi(emptySong()).slice(0, 40)))
    await waitFor(() => expect(mocks.error).toHaveBeenCalledOnce())
    expect(mocks.setSong).not.toHaveBeenCalled()
  })

  // An error in the handler is an unhandled rejection, which fails the test run
  it.each([
    ["text", []],
    ["other files", [new File([], "image.png", { type: "image/png" })]],
  ])("ignores %s", async (_, files) => {
    drop(...files)
    await Promise.resolve()
    expect(mocks.setSong).not.toHaveBeenCalled()
    expect(mocks.error).not.toHaveBeenCalled()
  })
})
