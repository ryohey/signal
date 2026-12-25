import { render, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { DesktopUpdateNotice } from "./DesktopUpdateNotice"

const mocks = vi.hoisted(() => ({
  isLoggedIn: true,
  show: vi.fn(),
  getConfig: vi.fn(),
  getVersion: vi.fn(),
}))

vi.mock("dialog-hooks", () => ({ useDialog: () => ({ show: mocks.show }) }))
vi.mock("../../hooks/useAuth", () => ({
  useAuth: () => ({ isLoggedIn: mocks.isLoggedIn }),
}))
vi.mock("../../services/cloud", () => ({
  getCloud: () => ({ api: { config: { $get: mocks.getConfig } } }),
}))

const setup = (version: string, minimumVersion: string) => {
  mocks.getVersion.mockResolvedValue(version)
  mocks.getConfig.mockResolvedValue({
    json: async () => ({ desktop: { minimumVersion } }),
  })
  vi.stubGlobal("electronAPI", { getVersion: mocks.getVersion })
  render(<DesktopUpdateNotice />)
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.isLoggedIn = true
})

describe("DesktopUpdateNotice", () => {
  it("asks to update a version that is too old", async () => {
    setup("0.5.1", "0.6.0")
    await waitFor(() => expect(mocks.show).toHaveBeenCalledOnce())
  })

  it("stays quiet with a supported version", async () => {
    setup("0.6.0", "0.6.0")
    await waitFor(() => expect(mocks.getVersion).toHaveBeenCalled())
    await Promise.resolve()
    expect(mocks.show).not.toHaveBeenCalled()
  })

  it("does not ask people who are signed out", () => {
    mocks.isLoggedIn = false
    setup("0.5.1", "0.6.0")
    expect(mocks.getConfig).not.toHaveBeenCalled()
  })
})
