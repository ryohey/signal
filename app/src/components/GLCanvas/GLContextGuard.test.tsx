import { useRenderer } from "@ryohey/webgl-react"
import { act, render, screen } from "@testing-library/react"
import { type FC, useLayoutEffect } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { GLContextGuard } from "./GLContextGuard"

vi.mock("@ryohey/webgl-react", () => ({ useRenderer: vi.fn() }))

let isLost = false
let canvas: HTMLCanvasElement
const onCreate = vi.fn()

const Shape: FC<{ broken?: boolean }> = ({ broken = false }) => {
  useLayoutEffect(() => {
    if (isLost || broken) {
      throw new Error("An error occurred compiling the shaders: null")
    }
    onCreate()
  }, [broken])
  return <div data-testid="shape" />
}

const lose = () => {
  isLost = true
}
const dispatch = (type: string) => {
  const event = new Event(type, { cancelable: true })
  act(() => {
    canvas.dispatchEvent(event)
  })
  return event
}
const restore = () => {
  isLost = false
  dispatch("webglcontextrestored")
}

describe("GLContextGuard", () => {
  beforeEach(() => {
    isLost = false
    onCreate.mockClear()
    canvas = document.createElement("canvas")
    const gl = { canvas, isContextLost: () => isLost }
    vi.mocked(useRenderer).mockReturnValue({ gl } as unknown as ReturnType<
      typeof useRenderer
    >)
    vi.spyOn(console, "error").mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it("mounts the content again when the context is restored", () => {
    render(
      <GLContextGuard>
        <Shape />
      </GLContextGuard>,
    )
    expect(onCreate).toHaveBeenCalledTimes(1)

    lose()
    const event = dispatch("webglcontextlost")
    expect(event.defaultPrevented).toBe(true)
    expect(screen.queryByTestId("shape")).toBeNull()

    restore()
    expect(screen.queryByTestId("shape")).not.toBeNull()
    expect(onCreate).toHaveBeenCalledTimes(2)
  })

  it("survives content that mounts before the event arrives", () => {
    const content = (count: number) => (
      <GLContextGuard>
        {Array.from({ length: count }, (_, i) => (
          <Shape key={i} />
        ))}
      </GLContextGuard>
    )
    const { rerender } = render(content(1))
    lose()
    rerender(content(2))
    expect(screen.queryByTestId("shape")).toBeNull()

    dispatch("webglcontextlost")
    restore()
    expect(screen.queryAllByTestId("shape")).toHaveLength(2)
  })

  it("does not hide errors that have another cause", () => {
    expect(() =>
      render(
        <GLContextGuard>
          <Shape broken />
        </GLContextGuard>,
      ),
    ).toThrow("compiling the shaders")
  })
})
