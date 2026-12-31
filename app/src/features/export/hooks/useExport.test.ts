import { renderAudio } from "@signal-app/player"
import { act, renderHook } from "@testing-library/react"
import { useDialog } from "dialog-hooks"
import { Provider } from "jotai"
import { expect, it, vi } from "vitest"
import { downloadBlob } from "../../../helpers/Downloader"
import { useLocalization } from "../../../localize/useLocalization"
import { encodeWAV } from "../lib/encodeAudio"
import { useExport, useExportSong } from "./useExport"

vi.mock("@signal-app/player", () => ({ renderAudio: vi.fn() }))
vi.mock("dialog-hooks", () => ({ useDialog: vi.fn() }))
vi.mock("../../../localize/useLocalization", () => ({
  useLocalization: vi.fn(),
}))
vi.mock("../../../helpers/Downloader", () => ({ downloadBlob: vi.fn() }))
vi.mock("../lib/encodeAudio", () => ({
  encodeWAV: vi.fn(),
  encodeMp3: vi.fn(),
}))
vi.mock("../../../services/services", () => ({
  chosenSampleRate: null,
  synth: { loadedSoundFont: { data: new ArrayBuffer(0) } },
  songStore: {
    song: {
      allEvents: [{ tick: 120 }],
      timebase: 480,
      updateEndOfSong: vi.fn(),
    },
    subscribeSong: () => () => {},
  },
}))

const pendingRender = () => {
  let finish!: () => void
  const promise = new Promise<AudioBuffer>((resolve) => {
    finish = () => resolve({} as AudioBuffer)
  })
  return { promise, finish }
}

const showDialog = vi.fn()

const setup = () => {
  vi.resetAllMocks()
  vi.mocked(useDialog).mockReturnValue({ show: showDialog })
  vi.mocked(useLocalization).mockReturnValue({
    "export-error-failed": "failed message",
  } as ReturnType<typeof useLocalization>)
  return renderHook(() => ({ run: useExportSong(), ...useExport() }), {
    wrapper: Provider,
  }).result
}

it("ignores progress and completion from a canceled render after restarting", async () => {
  const result = setup()
  const old = pendingRender()
  const next = pendingRender()
  vi.mocked(renderAudio)
    .mockReturnValueOnce(old.promise)
    .mockReturnValueOnce(next.promise)
  let first!: Promise<void>
  act(() => {
    first = result.current.run("WAV")
  })
  const options = vi.mocked(renderAudio).mock.calls[0][4]
  act(() => result.current.cancelExport())
  expect(result.current.openExportProgressDialog).toBe(false)
  let second!: Promise<void>
  act(() => {
    second = result.current.run("WAV")
  })
  await act(async () => {
    vi.mocked(renderAudio).mock.calls[1][4].onProgress?.(1, 4)
    options.onProgress?.(1, 2)
    old.finish()
    await first
  })
  expect(options.cancel?.()).toBe(true)
  expect(result.current.progress).toBe(0.25)
  expect(result.current.openExportProgressDialog).toBe(true)
  expect(encodeWAV).not.toHaveBeenCalled()
  expect(downloadBlob).not.toHaveBeenCalled()
  await act(async () => {
    next.finish()
    await second
  })
  expect(downloadBlob).toHaveBeenCalledTimes(1)
  expect(result.current.openExportProgressDialog).toBe(false)
})

it("skips the download if canceled during encoding", async () => {
  const result = setup()
  vi.mocked(encodeWAV).mockImplementationOnce(async () => {
    result.current.cancelExport()
    return new Uint8Array(0)
  })
  await act(() => result.current.run("WAV"))
  expect(downloadBlob).not.toHaveBeenCalled()
  expect(showDialog).not.toHaveBeenCalled()
  expect(result.current.openExportProgressDialog).toBe(false)
})

it("closes progress and tells the user on failure", async () => {
  const result = setup()
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
  const error = new Error("failed")
  vi.mocked(renderAudio).mockRejectedValueOnce(error)
  await act(() => result.current.run("WAV"))
  expect(warn).toHaveBeenCalledWith(error)
  warn.mockRestore()
  expect(showDialog).toHaveBeenCalledTimes(1)
  expect(showDialog).toHaveBeenCalledWith(
    expect.objectContaining({ message: "failed message" }),
  )
  expect(result.current.openExportProgressDialog).toBe(false)
})

it("replaces an export without letting the old encoder dismiss its successor", async () => {
  const result = setup()
  const next = pendingRender()
  let second!: Promise<void>
  vi.mocked(encodeWAV).mockImplementationOnce(async () => {
    vi.mocked(renderAudio).mockReturnValueOnce(next.promise)
    second = result.current.run("MP3")
    throw new Error("obsolete encoder")
  })
  await act(() => result.current.run("WAV"))
  expect(result.current.openExportProgressDialog).toBe(true)
  expect(downloadBlob).not.toHaveBeenCalled()
  await act(async () => {
    next.finish()
    await second
  })
  expect(downloadBlob).toHaveBeenCalledTimes(1)
  expect(downloadBlob).toHaveBeenCalledWith(expect.any(Blob), "song.mp3")
})
