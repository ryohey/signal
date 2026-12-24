// @vitest-environment jsdom
import { act, type ReactNode } from "react"
import { createRoot } from "react-dom/client"
import { afterEach, describe, expect, it, vi } from "vitest"
import { SongPage } from "./SongPage.js"
import { UserPage } from "./UserPage.js"

const { getSong, getUser } = vi.hoisted(() => ({
  getSong: vi.fn(),
  getUser: vi.fn(),
}))

vi.mock("../hooks/useStores.js", () => ({
  useStores: () => ({
    cloudSongRepository: { get: getSong },
    cloudSongDataRepository: {},
    userRepository: { get: getUser },
    player: {},
    authStore: { authUser: null },
    songStore: { currentSong: null },
  }),
}))
vi.mock("../hooks/useIsPlaying.js", () => ({ useIsPlaying: () => false }))
vi.mock("../actions/song.js", () => ({ playSong: vi.fn() }))
vi.mock("dialog-hooks", () => ({ useToast: () => ({ error: vi.fn() }) }))
vi.mock("../components/UserSongList.js", () => ({ UserSongList: () => null }))
vi.mock("../layouts/PageLayout.js", () => ({
  PageLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  PageTitle: ({ children }: { children: ReactNode }) => <h1>{children}</h1>,
}))
vi.mock("../localize/useLocalization.js", () => ({ Localized: () => null }))
vi.mock("react-helmet-async", () => ({ Helmet: () => null }))

afterEach(() => {
  document.body.innerHTML = ""
  vi.resetAllMocks()
})

describe("community page loading errors", () => {
  for (const [name, page, nextPage, get, message] of [
    [
      "song",
      <SongPage songId="one" />,
      <SongPage songId="two" />,
      getSong,
      "Failed to load song",
    ],
    [
      "user",
      <UserPage userId="one" />,
      <UserPage userId="two" />,
      getUser,
      "Failed to load user profile",
    ],
  ] as const) {
    it(`shows the ${name} error after a failed request`, async () => {
      get.mockRejectedValue(new Error("network unavailable"))
      const container = document.createElement("div")
      document.body.appendChild(container)
      const root = createRoot(container)
      await act(async () => {
        root.render(page)
      })
      expect(container.textContent).toContain(message)
      expect(container.textContent).toContain("network unavailable")
      expect(container.textContent).not.toContain("Loading...")
      get.mockResolvedValue(null)
      await act(async () => root.render(nextPage))
      expect(get).toHaveBeenLastCalledWith("two")
      expect(container.textContent).not.toContain(message)
      expect(container.textContent).not.toContain("Loading...")
      await act(async () => root.unmount())
    })
  }
})
