import { emptySong, type NoteEvent } from "@signal-app/core"
import { act, renderHook } from "@testing-library/react"
import { Provider } from "jotai"
import type { ReactNode } from "react"
import { expect, it } from "vitest"
import { useBeats } from "../../../hooks/useBeats"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { songStore } from "../../../services/services"
import { PianoRollProvider } from "../context/PianoRollProvider"
import { PianoRollScope } from "../context/PianoRollScope"
import { useNotes } from "./useNotes"

it("reuses visible geometry while scrolling and replaces it for edits and range changes", () => {
  songStore.song = emptySong()
  const track = songStore.song.tracks[1]
  track.addEvent<NoteEvent>({
    type: "channel",
    subtype: "note",
    tick: 120,
    duration: 120,
    velocity: 100,
    noteNumber: 60,
  })
  const { result } = renderHook(
    () => ({ notes: useNotes(), beats: useBeats(), ...useTickScroll() }),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <Provider>
          <PianoRollProvider>
            <PianoRollScope>{children}</PianoRollScope>
          </PianoRollProvider>
        </Provider>
      ),
    },
  )
  act(() => result.current.setCanvasWidth(100))
  const scroll = (ticks: number) =>
    act(() => result.current.setScrollLeftInTicks(ticks))

  const { notes, beats } = result.current
  expect(notes).toHaveLength(1)
  expect(beats.length).toBeGreaterThan(1)

  scroll(10)
  expect(result.current.scrollLeft).toBe(1)
  expect(result.current.notes).toBe(notes)
  expect(result.current.beats).toBe(beats)

  act(() => {
    track.updateEvents([{ id: notes[0].id, velocity: 50 }])
  })
  expect(result.current.notes[0].velocity).toBe(50)
  expect(result.current.notes).not.toBe(notes)

  act(() => result.current.scaleAroundPointX(0.02, 0))
  expect(result.current.beats).toHaveLength(beats.length)
  expect(result.current.beats[1].x).toBeGreaterThan(beats[1].x)
  expect(result.current.notes[0].width).toBeGreaterThan(notes[0].width)

  scroll(960)
  expect(result.current.notes).toHaveLength(0)
  expect(result.current.beats[0].tick).toBeGreaterThan(beats[0].tick)
})
