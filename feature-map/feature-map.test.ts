import { lintFeatureMap } from "@signal-app/feature-replay"
import { expect, it } from "vitest"

it("the feature map follows its own rules", () => {
  expect(lintFeatureMap(import.meta.dirname)).toStrictEqual([])
})
