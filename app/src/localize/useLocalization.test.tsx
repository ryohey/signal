import { renderHook } from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import { useCurrentLanguage } from "./useLocalization"

afterEach(() => vi.unstubAllGlobals())

// Safari on the iPhone and the iPad reports the region as well
it.each([
  ["ja", "ja"],
  ["ja-JP", "ja"],
  ["fr-CA", "fr"],
  ["zh-TW", "zh-Hant"],
  ["en-US", "en"],
  ["de-DE", "en"],
])("shows %s in %s", (browserLanguage, expected) => {
  vi.stubGlobal("navigator", { language: browserLanguage })
  expect(renderHook(() => useCurrentLanguage()).result.current).toBe(expected)
})
