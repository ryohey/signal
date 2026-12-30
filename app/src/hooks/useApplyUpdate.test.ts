import { act, renderHook } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import { useApplyUpdate } from "./useApplyUpdate"

const mocks = vi.hoisted(() => ({
  song: {
    isSaved: false,
    onContentChanged: { subscribe: vi.fn(() => () => {}) },
  },
  reload: vi.fn(),
  activate: vi.fn().mockResolvedValue(true),
  recorder: { isRecording: false },
}))
vi.mock("../services/services", () => ({
  songStore: { song: mocks.song },
  midiRecorder: mocks.recorder,
}))
vi.mock("../helpers/webUpdate", () => ({ activateUpdate: mocks.activate }))
vi.mock("../helpers/reloadPage", () => ({ reloadPage: mocks.reload }))
vi.mock("../features/transport-panel/hooks/useIsRecording", () => ({
  useIsRecording: () => mocks.recorder.isRecording,
}))
afterEach(() => {
  vi.clearAllMocks()
  vi.restoreAllMocks()
  mocks.song.isSaved = false
  mocks.recorder.isRecording = false
})
it("does not activate or reload when the musician cancels", async () => {
  vi.spyOn(window, "confirm").mockReturnValue(false)
  const { result } = renderHook(useApplyUpdate)
  await act(result.current.apply)
  expect(mocks.activate).not.toHaveBeenCalled()
  expect(mocks.reload).not.toHaveBeenCalled()
})
it("reloads only after confirmation", async () => {
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(true)
  const { result } = renderHook(useApplyUpdate)
  await act(result.current.apply)
  expect(confirm).toHaveBeenCalledTimes(1)
  expect(mocks.reload).toHaveBeenCalledOnce()
})
it("keeps edits made while the worker activates", async () => {
  mocks.song.isSaved = true
  mocks.song.onContentChanged.subscribe.mockImplementationOnce(
    (...args: unknown[]) => {
      const listener = args[0] as () => void
      queueMicrotask(listener)
      return () => {}
    },
  )
  const { result } = renderHook(useApplyUpdate)
  await act(result.current.apply)
  expect(mocks.reload).not.toHaveBeenCalled()
})
it("leaves recording alone", async () => {
  mocks.recorder.isRecording = true
  const { result } = renderHook(useApplyUpdate)
  expect(result.current.disabled).toBe(true)
  await act(result.current.apply)
  expect(mocks.activate).not.toHaveBeenCalled()
})
