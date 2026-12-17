/** biome-ignore-all lint/suspicious/noExplicitAny: ignore in test */
import { type NoteEvent, SongStore } from "@signal-app/core"
import { createVelocityEditor } from "@signal-app/velocity-editor"
import { act, renderHook } from "@testing-library/react"
import { createStore, Provider } from "jotai"
import type { ReactNode } from "react"
import { describe, expect, it, vi } from "vitest"
import { TickTransform } from "../../../entities/transform/TickTransform"
import { useHistory } from "../../../hooks/useHistory"
import { StoreContext } from "../../../hooks/useStores"
import { VelocityTransform } from "../entities/VelocityTransform"
import { VelocityEditorContext } from "../hooks/useVelocityEditor"
import { useVelocityPaintGesture } from "./useVelocityPaintGesture"

let selectedNoteIds: number[] = []
vi.mock("../../piano-roll/hooks/usePianoRoll", () => ({
  usePianoRoll: () => ({ selectedNoteIds }),
}))

// one pixel per tick, so x === tick
const tickScroll = { transform: new TickTransform(1), scrollLeft: 0 }
vi.mock("../../../hooks/useTickScroll", () => ({
  useTickScroll: () => tickScroll,
}))

// height 127 makes getVelocity(y) === 127 - y
const velocityTransform = new VelocityTransform(127)

const NOTE_TICKS = [0, 120, 240, 360]

// A real song with a real track and the real undo history
const setup = (velocities: number[], selectedIndexes: number[] = []) => {
  const songStore = new SongStore()
  // tracks[0] is the conductor track
  const track = songStore.song.tracks[1]
  const notes = track.addEvents<NoteEvent>(
    velocities.map((velocity, i) => ({
      type: "channel",
      subtype: "note",
      tick: NOTE_TICKS[i],
      duration: 120,
      noteNumber: 60,
      velocity,
    })),
  )
  const ids = notes.map((n) => n.id)
  selectedNoteIds = selectedIndexes.map((i) => ids[i])

  // an isolated jotai store keeps each test's undo history separate
  const jotaiStore = createStore()
  const wrapper = ({ children }: { children: ReactNode }) => (
    <Provider store={jotaiStore}>
      <StoreContext.Provider value={{ songStore } as any}>
        <VelocityEditorContext.Provider value={createVelocityEditor(track)}>
          {children}
        </VelocityEditorContext.Provider>
      </StoreContext.Provider>
    </Provider>
  )
  // useHistory's members are hooks, so they must be read while rendering
  const { result } = renderHook(
    () => {
      const { pushHistory, undo, hasUndo } = useHistory()
      return {
        gesture: useVelocityPaintGesture(velocityTransform),
        pushHistory,
        undo,
        hasUndo,
      }
    },
    { wrapper },
  )
  const { gesture, pushHistory, undo } = result.current

  // the current track after undo/redo replaces the song
  const velocities_ = () =>
    ids.map(
      (id) =>
        (songStore.song.tracks[1].getEventById(id) as NoteEvent | undefined)
          ?.velocity,
    )
  const noteCount = () =>
    songStore.song.tracks[1].events.filter(
      (e) => (e as NoteEvent).subtype === "note",
    ).length

  return {
    track,
    ids,
    gesture,
    pushHistory: () => act(() => pushHistory()),
    undo: () => act(() => undo()),
    velocities: velocities_,
    noteCount,
    hasUndo: () => result.current.hasUndo,
  }
}

// mousedown at (tick, velocity), move through `moves`, then mouseup
const paint = (
  gesture: ReturnType<typeof useVelocityPaintGesture>,
  start: { tick: number; velocity: number },
  moves: { tick: number; velocity: number }[],
) => {
  const startY = 127 - start.velocity
  act(() => {
    gesture({
      nativeEvent: {
        clientX: start.tick,
        clientY: startY,
        offsetX: start.tick,
        offsetY: startY,
      },
    } as any)
    for (const m of moves) {
      document.dispatchEvent(
        new MouseEvent("mousemove", {
          clientX: m.tick,
          clientY: 127 - m.velocity,
        }),
      )
    }
    document.dispatchEvent(new MouseEvent("mouseup"))
  })
}

describe("useVelocityPaintGesture history", () => {
  it("undoes only the paint stroke, not the previous action", () => {
    const t = setup([30, 40, 50, 60])
    // a previous action: record history, then add a note
    t.pushHistory()
    t.track.addEvents<NoteEvent>([
      {
        type: "channel",
        subtype: "note",
        tick: 480,
        duration: 120,
        noteNumber: 62,
        velocity: 70,
      },
    ])
    expect(t.noteCount()).toBe(5)

    paint(t.gesture, { tick: 0, velocity: 100 }, [{ tick: 360, velocity: 100 }])
    expect(t.velocities()).toEqual([100, 100, 100, 60])

    t.undo()

    // the stroke is undone, the added note is still there
    expect(t.velocities()).toEqual([30, 40, 50, 60])
    expect(t.noteCount()).toBe(5)
  })

  it("makes continuous moves a single undo step", () => {
    const t = setup([30, 40, 50, 60])

    paint(t.gesture, { tick: 0, velocity: 100 }, [
      { tick: 120, velocity: 100 },
      { tick: 240, velocity: 90 },
      { tick: 360, velocity: 80 },
    ])
    expect(t.velocities()).not.toEqual([30, 40, 50, 60])

    t.undo()

    expect(t.velocities()).toEqual([30, 40, 50, 60])
    expect(t.hasUndo()).toBe(false)
  })

  it("does not record history for a click without movement", () => {
    const t = setup([30, 40, 50, 60])

    paint(t.gesture, { tick: 120, velocity: 100 }, [])

    expect(t.velocities()).toEqual([30, 40, 50, 60])
    expect(t.hasUndo()).toBe(false)
  })

  it("changes nothing when the stroke hits no note", () => {
    const t = setup([30, 40, 50, 60])

    paint(t.gesture, { tick: 130, velocity: 100 }, [
      { tick: 200, velocity: 100 },
    ])

    expect(t.velocities()).toEqual([30, 40, 50, 60])
  })

  it("paints only the selected notes", () => {
    const t = setup([30, 40, 50, 60], [1, 2])

    paint(t.gesture, { tick: 0, velocity: 100 }, [{ tick: 360, velocity: 100 }])

    expect(t.velocities()).toEqual([30, 100, 100, 60])
  })
})
