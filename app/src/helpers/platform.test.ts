import { afterEach, describe, expect, it, vi } from "vitest"
import { isIOS } from "./platform"

const SAFARI = "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.3"

describe("isIOS", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it.each([
    [
      "iPhone",
      `Mozilla/5.0 (iPhone; CPU iPhone OS 18_3 like Mac OS X) ${SAFARI}`,
      5,
      true,
    ],
    [
      "iPad",
      `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${SAFARI}`,
      5,
      true,
    ],
    [
      "Mac",
      `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${SAFARI}`,
      0,
      false,
    ],
    [
      "Windows with a touch screen",
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/140.0.0.0",
      10,
      false,
    ],
  ])("%s", (_name, userAgent, maxTouchPoints, expected) => {
    vi.stubGlobal("navigator", { userAgent, maxTouchPoints })
    expect(isIOS()).toBe(expected)
  })
})
