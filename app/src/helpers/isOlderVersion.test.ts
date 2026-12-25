import { describe, expect, it } from "vitest"
import { isOlderVersion } from "./isOlderVersion"

describe("isOlderVersion", () => {
  it.each([
    ["0.5.0", "0.5.1", true],
    ["0.9.0", "0.10.0", true],
    ["0.10.0", "0.9.9", false],
    ["1.0.0", "0.9.9", false],
    ["0.5.1", "0.5.1", false],
    ["0.5.1", "0.0.0", false],
  ])("%s is older than %s: %s", (version, than, expected) => {
    expect(isOlderVersion(version, than)).toBe(expected)
  })
})
