import { atom, useAtomValue, useSetAtom } from "jotai"
import type { CSSProperties, FC, ReactNode } from "react"
import { createPortal } from "react-dom"

const slotAtoms = {
  // next to each other, below the editor in portrait
  tools: atom<HTMLElement | null>(null),
  // always in the bar at the top
  view: atom<HTMLElement | null>(null),
}

type SlotName = keyof typeof slotAtoms

/** Where the bars of the phone layout show the tools of the open editor. */
export const CompactToolsSlot: FC<{
  name?: SlotName
  style?: CSSProperties
}> = ({ name = "tools", style }) => {
  const setSlot = useSetAtom(slotAtoms[name])
  return (
    <div
      ref={setSlot}
      style={{ display: "flex", alignItems: "center", ...style }}
    />
  )
}

/**
 * Shows its children in the bar. They stay a part of the editor that renders
 * them, so they can use its state.
 */
export const CompactTools: FC<{ slot?: SlotName; children: ReactNode }> = ({
  slot = "tools",
  children,
}) => {
  const element = useAtomValue(slotAtoms[slot])
  return element === null ? null : createPortal(children, element)
}
