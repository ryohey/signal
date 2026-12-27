import { atom, useAtomValue, useSetAtom } from "jotai"
import type { CSSProperties, FC, ReactNode } from "react"
import { createPortal } from "react-dom"

const slotAtom = atom<HTMLElement | null>(null)

/** Where the bars of the phone layout show the tools of the open editor. */
export const CompactToolsSlot: FC<{ style?: CSSProperties }> = ({ style }) => {
  const setSlot = useSetAtom(slotAtom)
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
export const CompactTools: FC<{ children: ReactNode }> = ({ children }) => {
  const slot = useAtomValue(slotAtom)
  return slot === null ? null : createPortal(children, slot)
}
