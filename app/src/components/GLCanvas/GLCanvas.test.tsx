import { GLFallback } from "@ryohey/webgl-react"
import { render, screen } from "@testing-library/react"
import type { FC } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { GLCanvas } from "./GLCanvas"

const WebGL2Content: FC = () => <div>WebGL 2</div>
const WebGL1Content: FC = () => <div>WebGL 1</div>

describe("GLCanvas", () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  // jsdom does not define WebGL2RenderingContext either
  it("falls back to WebGL 1 where the browser has no class for WebGL 2", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
      function (this: HTMLCanvasElement, type: string) {
        return type === "webgl"
          ? ({ canvas: this, isContextLost: () => false } as never)
          : null
      } as never,
    )
    vi.spyOn(window, "requestAnimationFrame").mockReturnValue(0)

    render(
      <GLCanvas width={100} height={100}>
        <GLFallback component={WebGL2Content} fallback={WebGL1Content} />
      </GLCanvas>,
    )
    expect(screen.queryByText("WebGL 1")).not.toBeNull()
  })
})
