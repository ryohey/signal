import { afterEach, describe, expect, it, vi } from "vitest"
import { isRunningInElectron } from "./platform"

const CHROME = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0.0.0"
const ELECTRON = `${CHROME} Electron/41.10.6 Safari/537.36`

describe("isRunningInElectron", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it("is true in the desktop app", () => {
    vi.stubGlobal("navigator", { userAgent: ELECTRON })
    vi.stubGlobal("electronAPI", {})
    expect(isRunningInElectron()).toBe(true)
  })

  it("is false when another Electron application opens the web version", () => {
    vi.stubGlobal("navigator", { userAgent: ELECTRON })
    expect(isRunningInElectron()).toBe(false)
  })

  it("is false in a browser", () => {
    vi.stubGlobal("navigator", { userAgent: CHROME })
    expect(isRunningInElectron()).toBe(false)
  })
})
