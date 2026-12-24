import { act, renderHook } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { VelocityTransform } from "../entities/VelocityTransform"
import {
  applyVelocityDelta,
  useDragVelocityGesture,
} from "./useDragVelocityGesture"

const pushHistoryMock = vi.fn()
vi.mock("../../../hooks/useHistory", () => ({
  useHistory: () => ({ pushHistory: pushHistoryMock }),
}))

let selectedNoteIdsMock: readonly number[] = []
const setNewNoteVelocityMock = vi.fn()
vi.mock("../../../features/piano-roll/hooks/usePianoRoll", () => ({
  usePianoRoll: () => ({
    selectedNoteIds: selectedNoteIdsMock,
    setNewNoteVelocity: setNewNoteVelocityMock,
  }),
}))

const velocitiesById = new Map<number, number>()
const getVelocitiesMock = vi.fn((noteIds: readonly number[]) =>
  noteIds
    .filter((id) => velocitiesById.has(id))
    .map((id) => ({ id, velocity: velocitiesById.get(id) as number })),
)
const setVelocityMock = vi.fn()
const setVelocitiesMock = vi.fn()
vi.mock("../hooks/useVelocityEditor", () => ({
  useVelocityEditor: () => ({
    getVelocities: getVelocitiesMock,
    setVelocity: setVelocityMock,
    setVelocities: setVelocitiesMock,
  }),
}))

let dragHandler: { onMouseMove?: (e: PointerEvent) => void } | undefined
vi.mock("../../../helpers/observeDrag", () => ({
  observeDrag: (
    _e: PointerEvent,
    handler: { onMouseMove?: (e: PointerEvent) => void },
  ) => {
    dragHandler = handler
  },
}))

// With a height of 127, VelocityTransform.getVelocity(y) is 127 - y, so a
// pointerdown at clientY=1000/offsetY=63 starts at velocity 64 and moving the
// pointer to clientY=c gives 64 + (1000 - c).
const mouseEventAt = (clientY: number, offsetY = 0) =>
  ({
    clientY,
    offsetY,
    stopPropagation: vi.fn(),
  }) as unknown as PointerEvent

const renderGesture = () =>
  renderHook(() => useDragVelocityGesture(new VelocityTransform(127)))

describe("applyVelocityDelta", () => {
  it("shifts all velocities by the delta, preserving relative differences", () => {
    const base = [
      { id: 1, velocity: 100 },
      { id: 2, velocity: 60 },
      { id: 3, velocity: 120 },
    ]

    expect(applyVelocityDelta(base, -10)).toEqual([
      { id: 1, velocity: 90 },
      { id: 2, velocity: 50 },
      { id: 3, velocity: 110 },
    ])
  })

  it("clamps each velocity to 1..127 and restores the bases on the way back", () => {
    const base = [
      { id: 1, velocity: 100 },
      { id: 2, velocity: 60 },
      { id: 3, velocity: 120 },
    ]

    // A large positive delta pins the loud notes at 127 while the quiet
    // note keeps moving.
    expect(applyVelocityDelta(base, 63)).toEqual([
      { id: 1, velocity: 127 },
      { id: 2, velocity: 123 },
      { id: 3, velocity: 127 },
    ])
    expect(applyVelocityDelta(base, -100)).toEqual([
      { id: 1, velocity: 1 },
      { id: 2, velocity: 1 },
      { id: 3, velocity: 20 },
    ])
    // Returning to delta 0 restores the original velocities exactly.
    expect(applyVelocityDelta(base, 0)).toEqual(base)
  })
})

describe("useDragVelocityGesture", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    selectedNoteIdsMock = []
    velocitiesById.clear()
    dragHandler = undefined
  })

  it("applies a relative delta to all selected notes with one history entry per drag", () => {
    selectedNoteIdsMock = [1, 2, 3]
    velocitiesById.set(1, 100)
    velocitiesById.set(2, 60)
    velocitiesById.set(3, 120)

    const { result } = renderGesture()

    act(() => {
      result.current(mouseEventAt(1000, 63), 2)
    })
    expect(pushHistoryMock).toHaveBeenCalledTimes(1)
    expect(getVelocitiesMock).toHaveBeenCalledWith([1, 2, 3])
    expect(setVelocityMock).not.toHaveBeenCalled()
    // The press itself is delta 0: the selection is left unchanged.
    expect(setVelocitiesMock).toHaveBeenLastCalledWith([
      { id: 1, velocity: 100 },
      { id: 2, velocity: 60 },
      { id: 3, velocity: 120 },
    ])
    expect(setNewNoteVelocityMock).toHaveBeenLastCalledWith(60)

    // Move up by 10 velocity points (delta -10).
    act(() => {
      dragHandler?.onMouseMove?.(mouseEventAt(1010))
    })
    expect(setVelocitiesMock).toHaveBeenLastCalledWith([
      { id: 1, velocity: 90 },
      { id: 2, velocity: 50 },
      { id: 3, velocity: 110 },
    ])
    expect(setNewNoteVelocityMock).toHaveBeenLastCalledWith(50)

    // Drag to the top (delta +63): values clamp at 127.
    act(() => {
      dragHandler?.onMouseMove?.(mouseEventAt(937))
    })
    expect(setVelocitiesMock).toHaveBeenLastCalledWith([
      { id: 1, velocity: 127 },
      { id: 2, velocity: 123 },
      { id: 3, velocity: 127 },
    ])
    expect(setNewNoteVelocityMock).toHaveBeenLastCalledWith(123)

    // Drag back to the start: the original velocities are restored.
    act(() => {
      dragHandler?.onMouseMove?.(mouseEventAt(1000))
    })
    expect(setVelocitiesMock).toHaveBeenLastCalledWith([
      { id: 1, velocity: 100 },
      { id: 2, velocity: 60 },
      { id: 3, velocity: 120 },
    ])
    expect(setNewNoteVelocityMock).toHaveBeenLastCalledWith(60)

    // The whole drag produced exactly one undo step.
    expect(pushHistoryMock).toHaveBeenCalledTimes(1)
    expect(setVelocityMock).not.toHaveBeenCalled()
  })

  it("sets the dragged note absolutely when it is the only selected note", () => {
    selectedNoteIdsMock = [2]
    velocitiesById.set(2, 60)

    const { result } = renderGesture()

    act(() => {
      result.current(mouseEventAt(1000, 63), 2)
    })
    expect(setVelocityMock).toHaveBeenLastCalledWith([2], 64)
    expect(setVelocitiesMock).not.toHaveBeenCalled()

    act(() => {
      dragHandler?.onMouseMove?.(mouseEventAt(1010))
    })
    expect(setVelocityMock).toHaveBeenLastCalledWith([2], 54)
    expect(setNewNoteVelocityMock).toHaveBeenLastCalledWith(54)
    expect(pushHistoryMock).toHaveBeenCalledTimes(1)
  })

  it("sets only the dragged note when it is not part of the selection", () => {
    selectedNoteIdsMock = [1, 3]
    velocitiesById.set(1, 100)
    velocitiesById.set(2, 60)
    velocitiesById.set(3, 120)

    const { result } = renderGesture()

    act(() => {
      result.current(mouseEventAt(1000, 63), 2)
    })
    expect(getVelocitiesMock).not.toHaveBeenCalled()
    expect(setVelocityMock).toHaveBeenLastCalledWith([2], 64)
    expect(setVelocitiesMock).not.toHaveBeenCalled()

    act(() => {
      dragHandler?.onMouseMove?.(mouseEventAt(990))
    })
    expect(setVelocityMock).toHaveBeenLastCalledWith([2], 74)
    expect(pushHistoryMock).toHaveBeenCalledTimes(1)
  })
})
