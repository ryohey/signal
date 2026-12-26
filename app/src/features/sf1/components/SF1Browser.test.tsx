import { ThemeProvider } from "@emotion/react"
import type { SF1Instrument, SF1SoundFont } from "@signal-app/sf1"
import { act, fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { SF1Browser } from "./SF1Browser"

const mocks = vi.hoisted(() => ({
  getSoundFonts: vi.fn(),
  getInstruments: vi.fn(),
  getInstrumentFile: vi.fn(),
  play: vi.fn(),
  stop: vi.fn(),
  error: vi.fn(),
}))

vi.mock("../../../services/services", () => ({
  sf1Client: mocks,
  instrumentPreviewer: mocks,
}))
vi.mock("dialog-hooks", () => ({ useToast: () => ({ error: mocks.error }) }))

const soundFont = (props: Partial<SF1SoundFont>): SF1SoundFont => ({
  id: "",
  name: "",
  description: "",
  author: "",
  license: "",
  packageVersion: "",
  updatedAt: "2026-01-01T00:00:00Z",
  requests: 0,
  ...props,
})

const instrument = (props: Partial<SF1Instrument>): SF1Instrument => ({
  id: "",
  name: "",
  file: "",
  size: 0,
  sha256: "",
  isDrum: false,
  bank: 0,
  program: 0,
  ...props,
})

const options = () =>
  screen
    .getAllByTestId("select-box")
    .map((list) => [...list.children].map((c) => c.textContent))

const renderBrowser = async () => {
  const onSelect = vi.fn()
  await act(async () => {
    render(
      <ThemeProvider theme={{} as never}>
        <SF1Browser
          selectedReference={undefined}
          isRhythmTrack={false}
          onSelect={onSelect}
        />
      </ThemeProvider>,
    )
  })
  return onSelect
}

beforeEach(() => {
  vi.resetAllMocks()
  mocks.getSoundFonts.mockResolvedValue([
    soundFont({ id: "band", name: "Band", packageVersion: "1", requests: 1 }),
    soundFont({
      id: "harp",
      name: "Big Harp",
      packageVersion: "2",
      requests: 9,
    }),
  ])
  mocks.getInstruments.mockImplementation(async (version: string) =>
    version === "1"
      ? [
          instrument({ id: "cello", name: "Cello", sha256: "c" }),
          instrument({ id: "kit", name: "Kit", sha256: "k", isDrum: true }),
        ]
      : [instrument({ id: "i", name: "Instrument", sha256: "h", file: "f" })],
  )
  mocks.getInstrumentFile.mockResolvedValue(new ArrayBuffer(0))
  // Plays until it is stopped
  mocks.play.mockReturnValue(new Promise(() => {}))
})

describe("SF1Browser", () => {
  it("lists the most popular SoundFont first, with its instruments", async () => {
    await renderBrowser()
    expect(options()).toEqual([["Big Harp", "Band"], ["Big Harp"]])
  })

  it("shows the instruments that fit the track", async () => {
    await renderBrowser()
    await act(async () => fireEvent.click(screen.getByText("Band")))
    expect(options()[1]).toEqual(["Cello"])
  })

  it("searches SoundFonts", async () => {
    await renderBrowser()
    const field = screen.getAllByRole("searchbox")[0]
    await act(async () => fireEvent.change(field, { target: { value: "ban" } }))
    expect(options()).toEqual([["Band"], ["Cello"]])
  })

  it("selects and plays an instrument, and stops it with another click", async () => {
    const onSelect = await renderBrowser()
    const click = () =>
      act(async () => fireEvent.click(screen.getAllByText("Big Harp")[1]))
    await click()
    expect(onSelect).toHaveBeenCalledExactlyOnceWith(
      {
        sha256: "h",
        registry: { font: "harp", instrument: "i" },
        title: "Big Harp",
        font: "Big Harp",
      },
      46,
    )
    expect(mocks.play).toHaveBeenCalledOnce()
    mocks.stop.mockClear()
    await click()
    expect(mocks.stop).toHaveBeenCalled()
    expect(mocks.play).toHaveBeenCalledOnce()
    expect(onSelect).toHaveBeenCalledOnce()
  })

  it("tells when an instrument can't be played", async () => {
    mocks.getInstrumentFile.mockRejectedValue(new Error())
    await renderBrowser()
    await act(async () => fireEvent.click(screen.getAllByText("Big Harp")[1]))
    expect(mocks.error).toHaveBeenCalledOnce()
  })

  it("can load the list again after a failure", async () => {
    mocks.getSoundFonts.mockRejectedValueOnce(new Error())
    await renderBrowser()
    expect(screen.queryByText("Band")).toBeNull()
    await act(async () => fireEvent.click(screen.getByText("Retry")))
    expect(screen.getByText("Band")).toBeTruthy()
  })
})
