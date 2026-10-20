import { renderHook } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { player } from "../../services/services"
import { usePlayerCallback } from "./usePlayerCallback"

describe("usePlayerCallback", () => {
  it("passes the player and reads its state at call time", () => {
    const { result } = renderHook(() =>
      usePlayerCallback((player, offset: number) => player.position + offset),
    )

    player.position = 480
    expect(result.current(10)).toBe(490)
  })
})
