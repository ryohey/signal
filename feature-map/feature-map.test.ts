import { lintFeatureMap } from "@signal-app/feature-replay"
import { expect, it } from "vitest"

// This reads and validates every log in one test. On a CI runner that tests all
// packages at once, that can take longer than the default of 5 seconds.
it("the feature map follows its own rules", { timeout: 60_000 }, () => {
  expect(lintFeatureMap(import.meta.dirname)).toStrictEqual([])
})
