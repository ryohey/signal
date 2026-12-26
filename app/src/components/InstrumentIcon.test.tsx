import { render } from "@testing-library/react"
import { expect, it } from "vitest"
import { InstrumentIcon } from "./InstrumentIcon"

it("uses a distinct icon for each GM family and one for all drum kits", () => {
  const { getByAltText, rerender } = render(
    <InstrumentIcon programNumber={0} />,
  )
  const icons = new Set<string | null>()
  for (let program = 0; program < 128; program += 8) {
    rerender(<InstrumentIcon programNumber={program} />)
    const src = getByAltText("").getAttribute("src")
    expect(src).toBeTruthy()
    icons.add(src)
    rerender(<InstrumentIcon programNumber={program + 7} />)
    expect(getByAltText("").getAttribute("src")).toBe(src)
  }
  expect(icons.size).toBe(16)

  rerender(<InstrumentIcon isRhythmTrack />)
  const kit = getByAltText("").getAttribute("src")
  expect(kit).toBeTruthy()
  expect(icons.has(kit)).toBe(false)
  rerender(<InstrumentIcon isRhythmTrack programNumber={56} />)
  expect(getByAltText("").getAttribute("src")).toBe(kit)
})
