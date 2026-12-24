import { createTempoEditor } from "@signal-app/tempo-editor"
import { describe, expect, it } from "vitest"
import { openSong } from "../../openSong"

const MAX_BPM = 320

const open = () => {
  const { conductorTrack, readState } = openSong("tempo-changes")
  return {
    editor: createTempoEditor(conductorTrack),
    readTempo: () => readState().tempo,
  }
}

describe("change the tempo", () => {
  it("adds a tempo where there is none, and replaces one that is there", () => {
    const { editor, readTempo } = open()

    editor.createOrUpdateItem(960, 90)
    editor.createOrUpdateItem(1920, 200)

    expect(readTempo()).toStrictEqual([
      { tick: 0, bpm: 120 },
      { tick: 960, bpm: 90 },
      { tick: 1920, bpm: 200 },
    ])
  })

  it("leaves one tempo when a point is dropped on another", () => {
    const { editor, readTempo } = open()
    const [, dragged] = editor.listItems()

    editor.moveItems([dragged.id], -1920, -60, MAX_BPM)
    editor.removeRedundantItems([dragged.id])

    expect(readTempo()).toStrictEqual([{ tick: 0, bpm: 100 }])
  })

  it("changes the value of one point only", () => {
    const { editor, readTempo } = open()
    const [, second] = editor.listItems()

    editor.setBpm(second.id, 161)

    expect(readTempo()).toStrictEqual([
      { tick: 0, bpm: 120 },
      { tick: 1920, bpm: 161 },
    ])
  })
})
