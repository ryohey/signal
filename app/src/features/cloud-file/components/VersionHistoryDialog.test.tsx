import { emptySong, songToMidi } from "@signal-app/core"
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { expect, it, vi } from "vitest"
import { VersionHistoryDialog } from "./VersionHistoryDialog"

const current = emptySong()
current.cloudSongId = "song"
const load = vi.fn()
const confirmSave = vi.fn()
const rename = vi.fn()
const save = vi.fn()
vi.mock("../../../actions", () => ({ useSetSong: () => load }))
vi.mock("../../../hooks/useAutoSave", () => ({
  useAutoSave: () => ({ onUserExplicitAction: vi.fn() }),
}))
vi.mock("../../../hooks/useSongSelector", () => ({
  useSongSelector: () => "song",
}))
vi.mock("../../../hooks/useSongCallback", () => ({
  useSongCallback: () => () => current,
}))
vi.mock("../../../hooks/useRootView", () => ({
  useRootView: () => ({
    openVersionHistory: true,
    setOpenVersionHistory: vi.fn(),
  }),
}))
vi.mock("../../../localize/useLocalization", async () => {
  const { default: t } = await import("../../../localize/localization")
  return { useLocalization: () => t.en }
})
vi.mock("dialog-hooks", () => ({
  usePrompt: () => ({ show: async () => "Intro" }),
  useToast: () => ({ error: vi.fn() }),
}))
vi.mock("../hooks/useCloudFile", () => ({
  useCloudFile: () => ({ saveIfNeeded: confirmSave }),
}))
vi.mock("../cloudSongs", () => ({
  listVersions: async () => [
    {
      id: "a",
      name: "Earlier",
      label: null,
      kind: "auto",
      createdAt: "2026-01-01",
    },
  ],
  getVersionMidi: async () => songToMidi(current),
  renameVersion: (...args: unknown[]) => rename(...args),
  saveVersion: (...args: unknown[]) => save(...args),
}))

it("names current and past versions and opens a draft only after confirmation", async () => {
  render(<VersionHistoryDialog />)
  await screen.findByText("Earlier")
  fireEvent.click(screen.getByText("Name current version"))
  await waitFor(() =>
    expect(save).toHaveBeenCalledWith(
      "song",
      current.name,
      expect.anything(),
      "Intro",
    ),
  )
  fireEvent.click(screen.getByText("Name version"))
  await waitFor(() => expect(rename).toHaveBeenCalledWith("song", "a", "Intro"))
  confirmSave.mockResolvedValueOnce(false).mockResolvedValueOnce(true)
  fireEvent.click(screen.getByText("Open"))
  await waitFor(() => expect(confirmSave).toHaveBeenCalledTimes(1))
  expect(load).not.toHaveBeenCalled()
  fireEvent.click(screen.getByText("Open"))
  await waitFor(() =>
    expect(load).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Earlier",
        cloudSongId: "song",
        isSaved: false,
      }),
    ),
  )
})
