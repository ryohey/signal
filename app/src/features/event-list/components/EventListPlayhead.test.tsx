import { act, render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { player } from "../../../services/services"
import { EventListPlayhead } from "./EventListPlayhead"

const items = [{ tick: 0 }, { tick: 1200 }, { tick: 1200 }, { tick: 1920 }]

const shownY = (position: number) => {
  act(() => {
    player.position = position
  })
  const { transform } = screen.getByTestId("event-list-playhead").style
  return Number(/translateY\((.*)px\)/.exec(transform)?.[1])
}

describe("EventListPlayhead", () => {
  it("is between the events before and after the position", () => {
    render(<EventListPlayhead items={items} rowHeight={10} />)

    expect(shownY(0)).toBe(0)
    expect(shownY(520)).toBe(9)
    // events on the position are still to be played
    expect(shownY(1200)).toBe(9)
    expect(shownY(1201)).toBe(29)
    expect(shownY(5000)).toBe(39)
  })
})
