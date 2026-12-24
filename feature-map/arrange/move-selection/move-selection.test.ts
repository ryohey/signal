import { createArrangeEditor } from "@signal-app/arrange-editor"
import { describe, expect, it } from "vitest"
import { openSong } from "../../openSong"

const PIANO = 1

const open = () => {
  const { song, readState } = openSong("two-tracks")
  const editor = createArrangeEditor(song)
  const move = (
    range: { fromTick: number; toTick: number },
    delta: { tick: number; trackIndex: number },
  ) => {
    const ids = editor.getEventIdsInSelection({
      ...range,
      fromTrackIndex: PIANO,
      toTrackIndex: PIANO + 1,
    })
    editor.moveEvents(ids, delta)
    const [, piano, bass] = readState().tracks
    return { piano, bass }
  }
  return { move }
}

const positions = (notes: { tick: number; pitch: number }[]) =>
  notes.map(({ tick, pitch }) => [tick, pitch])

describe("move a selection in the arrange view", () => {
  it("moves notes and controls in time together", () => {
    const { piano, bass } = open().move(
      { fromTick: 0, toTick: 1920 },
      { tick: 1920, trackIndex: 0 },
    )

    expect(positions(piano.notes)).toStrictEqual([
      [1920, 60],
      [1920, 67],
      [2880, 64],
    ])
    expect(piano.controls).toContainEqual({
      tick: 2880,
      kind: "controller 11",
      value: 90,
    })
    expect(positions(bass.notes)).toStrictEqual([[480, 36]])
  })

  it("moves notes to another track and keeps what is there", () => {
    const { piano, bass } = open().move(
      { fromTick: 1920, toTick: 3840 },
      { tick: 0, trackIndex: 1 },
    )

    expect(positions(piano.notes)).toStrictEqual([
      [0, 60],
      [960, 64],
    ])
    expect(positions(bass.notes)).toStrictEqual([
      [480, 36],
      [1920, 67],
    ])
  })
})
