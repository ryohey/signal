import { renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { describe, expect, it } from "vitest"
import type RootStore from "../../stores/RootStore"
import { StoreContext } from "../useStores"
import { usePlayerCallback } from "./usePlayerCallback"

describe("usePlayerCallback", () => {
  it("passes the player and reads its state at call time", () => {
    const player = { position: 0 }
    const rootStore = { player } as unknown as RootStore
    const wrapper = ({ children }: { children: ReactNode }) => (
      <StoreContext value={rootStore}>{children}</StoreContext>
    )
    const { result } = renderHook(
      () =>
        usePlayerCallback((player, offset: number) => player.position + offset),
      { wrapper },
    )

    player.position = 480
    expect(result.current(10)).toBe(490)
  })
})
