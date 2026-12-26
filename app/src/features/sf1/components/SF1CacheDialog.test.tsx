import { ThemeProvider } from "@emotion/react"
import { act, fireEvent, render, screen } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import type { CachedInstrument } from "../../../services/InstrumentCache"
import { SF1CacheDialog } from "./SF1CacheDialog"

const mocks = vi.hoisted(() => ({
  list: vi.fn(),
  delete: vi.fn(),
  error: vi.fn(),
}))

vi.mock("../../../services/services", () => ({ instrumentCache: mocks }))
vi.mock("dialog-hooks", () => ({ useToast: () => ({ error: mocks.error }) }))

let items: CachedInstrument[]

const names = () =>
  screen
    .getAllByRole("row")
    .slice(1)
    .map((row) => row.querySelectorAll("td")[1].textContent)

const click = (element: HTMLElement) =>
  act(async () => {
    fireEvent.click(element)
  })

beforeEach(async () => {
  vi.resetAllMocks()
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
  items = [
    { sha256: "h", name: "Harp", font: "B", size: 5000, downloadedAt: 2 },
    { sha256: "c", name: "Cello", font: "A", size: 9000, downloadedAt: 1 },
    { sha256: "k", name: "Kit", font: "B", size: 100, downloadedAt: 3 },
  ]
  mocks.list.mockImplementation(async () => items)
  mocks.delete.mockImplementation(async (hashes: string[]) => {
    items = items.filter((i) => !hashes.includes(i.sha256))
  })
  await act(async () => {
    render(
      <ThemeProvider theme={{} as never}>
        <SF1CacheDialog open onClose={() => {}} />
      </ThemeProvider>,
    )
  })
})

describe("SF1CacheDialog", () => {
  it("sorts by name and size, in both directions", async () => {
    expect(names()).toEqual(["Cello", "Harp", "Kit"])
    await click(screen.getByText("Name"))
    expect(names()).toEqual(["Kit", "Harp", "Cello"])
    await click(screen.getByText("Size"))
    expect(names()).toEqual(["Cello", "Harp", "Kit"])
    await click(screen.getByText("Size"))
    expect(names()).toEqual(["Kit", "Harp", "Cello"])
  })

  it("deletes the selected ones", async () => {
    await click(screen.getByRole("checkbox", { name: "Harp" }))
    await click(screen.getByText("Delete"))
    expect(mocks.delete).toHaveBeenCalledExactlyOnceWith(["h"])
    expect(names()).toEqual(["Cello", "Kit"])
  })

  it("clears the cache", async () => {
    await click(screen.getByText("Clear cache"))
    expect(items).toEqual([])
    expect(screen.queryByRole("table")).toBeNull()
  })

  it("only offers to open the folder in the desktop app", () => {
    expect(screen.queryByText("Open file location")).toBeNull()
  })
})
