import type { EventListItem } from "@signal-app/event-list-editor"
import { sortedIndexBy } from "lodash-es"
import { type FC, useRef } from "react"
import { useHeardTickEffect } from "../../../hooks/usePlayer"

/**
 * The line at the tick that is heard now, between the events before it and the
 * events that are on it or after it. Put it into the scrolled content.
 */
export const EventListPlayhead: FC<{
  items: readonly Pick<EventListItem, "tick">[]
  rowHeight: number
}> = ({ items, rowHeight }) => {
  const ref = useRef<HTMLDivElement>(null)

  useHeardTickEffect((tick) => {
    if (ref.current === null) {
      return
    }
    const index = sortedIndexBy(items, { tick }, (item) => item.tick)
    // stay inside of the content after the last row
    const y = Math.max(0, index * rowHeight - 1)
    ref.current.style.transform = `translateY(${y}px)`
  })

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: 1,
        background: "rgb(255, 0, 0)",
        pointerEvents: "none",
      }}
      ref={ref}
      data-testid="event-list-playhead"
    />
  )
}
