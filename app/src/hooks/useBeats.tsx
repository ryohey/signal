import { Beat } from "@signal-app/core"
import { atom, useAtomValue, useSetAtom, useStore } from "jotai"
import type { Store } from "jotai/vanilla/store"
import { createScope, ScopeProvider } from "jotai-scope"
import { useEffect } from "react"
import { useSongSelector } from "./useSongSelector"
import { useTickScroll } from "./useTickScroll"

export type BeatWithX = Beat & {
  readonly x: number
}

export const createBeatsScope = (parentStore: Store) =>
  createScope({
    atoms: [beatsAtom],
    parentStore,
  })

export function BeatsProvider({
  scope,
  children,
}: {
  scope: Store
  children: React.ReactNode
}) {
  const { transform, tickRange } = useTickScroll()
  const measures = useSongSelector((song) => song.measures)
  const timebase = useSongSelector((song) => song.timebase)
  const setBeats = useSetAtom(beatsAtom, { store: scope })

  // update beats when scroll, measures changed
  useEffect(() => {
    const beats = Beat.createInRange(measures, timebase, tickRange).map(
      (b) => ({
        ...b,
        x: Math.round(transform.getX(b.tick)),
      }),
    )
    setBeats(beats)
  }, [transform, tickRange, measures, timebase, setBeats])

  return <ScopeProvider scope={scope}>{children}</ScopeProvider>
}

export function useBeats(store: Store = useStore()) {
  "use no memo"
  return useAtomValue(beatsAtom, { store })
}

// atoms
const beatsAtom = atom<BeatWithX[]>([])
