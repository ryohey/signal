/** biome-ignore-all lint/suspicious/noExplicitAny: ignore in test */
import { type NoteEvent, Track } from "@signal-app/core"
import { createVelocityEditor } from "@signal-app/velocity-editor"
import { renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { VelocityTransform } from "../entities/VelocityTransform"
import { VelocityEditorContext } from "../hooks/useVelocityEditor"
import { useDragVelocityGesture } from "./useDragVelocityGesture"

const pushHistory = vi.fn()
vi.mock("../../../hooks/useHistory", () => ({
  useHistory: () => ({ pushHistory }),
}))

let selectedNoteIds: number[] = []
const setNewNoteVelocity = vi.fn()
vi.mock("../../piano-roll/hooks/usePianoRoll", () => ({
  usePianoRoll: () => ({ selectedNoteIds, setNewNoteVelocity }),
}))

// height 127 makes getVelocity(y) === 127 - y
const velocityTransform = new VelocityTransform(127)

const createTrack = (velocities: number[]) => {
  const track = new Track()
  track.channel = 0
  const notes = track.addEvents<NoteEvent>(
    velocities.map((velocity, i) => ({
      type: "channel",
      subtype: "note",
      tick: i * 120,
      duration: 120,
      noteNumber: 60,
      velocity,
    })),
  )
  return { track, ids: notes.map((n) => n.id) }
}

const velocitiesOf = (track: Track, ids: number[]) =>
  ids.map((id) => (track.getEventById(id) as NoteEvent).velocity)

const renderGesture = (track: Track) => {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <VelocityEditorContext.Provider value={createVelocityEditor(track)}>
      {children}
    </VelocityEditorContext.Provider>
  )
  return renderHook(() => useDragVelocityGesture(velocityTransform), {
    wrapper,
  }).result.current
}

// Starts a drag on the bar of `noteId` at velocity `startVelocity`
// and moves the mouse to each of `velocities`.
const drag = (
  gesture: ReturnType<typeof useDragVelocityGesture>,
  noteId: number,
  startVelocity: number,
  velocities: number[],
) => {
  const startY = 127 - startVelocity
  gesture(
    {
      clientY: startY,
      offsetY: startY,
      stopPropagation: () => {},
    } as any,
    noteId,
  )
  for (const v of velocities) {
    document.dispatchEvent(new MouseEvent("mousemove", { clientY: 127 - v }))
  }
  document.dispatchEvent(new MouseEvent("mouseup", { clientY: 0 }))
}

describe("useDragVelocityGesture", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    selectedNoteIds = []
  })

  it("pushes history once per drag", () => {
    const { track, ids } = createTrack([64])
    const gesture = renderGesture(track)

    drag(gesture, ids[0], 64, [70, 80, 90, 100])

    expect(pushHistory).toHaveBeenCalledTimes(1)
    expect(velocitiesOf(track, ids)).toEqual([100])
  })

  it("sets an unselected note to the dragged value", () => {
    const { track, ids } = createTrack([30, 60, 90])
    selectedNoteIds = [ids[1], ids[2]]
    const gesture = renderGesture(track)

    drag(gesture, ids[0], 30, [50])

    expect(velocitiesOf(track, ids)).toEqual([50, 60, 90])
    expect(setNewNoteVelocity).toHaveBeenLastCalledWith(50)
  })

  it("moves all selected notes by the drag amount", () => {
    const { track, ids } = createTrack([30, 60, 90])
    selectedNoteIds = ids
    const gesture = renderGesture(track)

    drag(gesture, ids[1], 60, [70, 80])

    expect(velocitiesOf(track, ids)).toEqual([50, 80, 110])
    expect(pushHistory).toHaveBeenCalledTimes(1)
  })

  it("clamps selected notes to 1..127 and restores spacing on the way back", () => {
    const { track, ids } = createTrack([30, 60, 90])
    selectedNoteIds = ids
    const gesture = renderGesture(track)

    drag(gesture, ids[1], 60, [127, 60])

    expect(velocitiesOf(track, ids)).toEqual([30, 60, 90])

    drag(gesture, ids[1], 60, [1])

    expect(velocitiesOf(track, ids)).toEqual([1, 1, 31])
  })
})
