import { describe, expect, it } from "vitest"
import {
  type ControlMode,
  restoreControlModes,
  storeControlModes,
} from "./ControlMode"

const modes: ControlMode[] = [
  { type: "pitchBend" },
  { type: "controller", controllerType: 7 },
]

describe("restoreControlModes", () => {
  it("adds the lyrics tab to a list stored before there was one", () => {
    expect(restoreControlModes({ controlModes: modes })).toEqual([
      ...modes,
      { type: "lyrics" },
    ])
  })

  it("does not bring back a lyrics tab that was removed", () => {
    expect(restoreControlModes(storeControlModes(modes))).toEqual(modes)
  })
})
