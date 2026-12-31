import { render } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import DrawCanvas from "./DrawCanvas"

describe("DrawCanvas", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("draws again when the browser restores the context", () => {
    const ctx = { save: vi.fn(), scale: vi.fn(), restore: vi.fn() }
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      ctx as never,
    )
    const draw = vi.fn()
    const { container, unmount } = render(
      <DrawCanvas draw={draw} width={10} height={10} />,
    )
    const canvas = container.querySelector("canvas")
    draw.mockClear()

    canvas?.dispatchEvent(new Event("contextrestored"))
    expect(draw).toHaveBeenCalledTimes(1)

    unmount()
    canvas?.dispatchEvent(new Event("contextrestored"))
    expect(draw).toHaveBeenCalledTimes(1)
  })
})
