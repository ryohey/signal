import type { Emitter } from "@signal-app/observable"
import { act, render } from "@testing-library/react"
import { beforeEach, expect, it, vi } from "vitest"
import type { SF1LoadFailure } from "../../../services/SF1InstrumentLoader"
import { sf1InstrumentLoader } from "../../../services/services"
import { SF1LoadFailureToast } from "./SF1LoadFailureToast"

const error = vi.hoisted(() => vi.fn())

vi.mock("dialog-hooks", () => ({ useToast: () => ({ error }) }))
vi.mock("../../../services/services", async () => {
  const { Emitter } = await import("@signal-app/observable")
  return { sf1InstrumentLoader: { onFailed: new Emitter() } }
})

const emit = (failures: SF1LoadFailure[]) =>
  act(() =>
    (sf1InstrumentLoader.onFailed as Emitter<readonly SF1LoadFailure[]>).emit(
      failures,
    ),
  )

const failure = (title: string, isNotFound = true): SF1LoadFailure => ({
  reference: { sha256: title, title },
  isNotFound,
})

beforeEach(() => {
  error.mockClear()
  render(<SF1LoadFailureToast />)
})

it("names the missing instruments in one message", () => {
  emit(["A", "B", "C", "D", "E"].map((n) => failure(n)))
  expect(error).toHaveBeenCalledOnce()
  expect(error.mock.calls[0][0]).toMatch(/not found.*A, B, C \(\+2\)$/)
})

it("tells apart what is missing and what did not load", () => {
  emit([failure("A"), failure("B", false)])
  expect(error).toHaveBeenCalledOnce()
  expect(error.mock.calls[0][0]).toMatch(/not found.* A \/ Couldn't load.* B$/)
})
