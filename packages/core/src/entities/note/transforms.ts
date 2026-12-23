import { clamp } from "lodash-es"
import type { NoteEvent } from "../event"
import { NoteNumber } from "../unit"

export type NoteTransform = (note: NoteEvent) => NoteEvent

export const transposeNote =
  (deltaPitch: number) =>
  <T extends Pick<NoteEvent, "noteNumber">>(note: T): T => ({
    ...note,
    noteNumber: NoteNumber.clamp(note.noteNumber + deltaPitch),
  })

const applyOperation = (operation: BatchUpdateOperation, value: number) => {
  switch (operation.type) {
    case "set":
      return operation.value
    case "add":
      return value + operation.value
    case "multiply":
      return value * operation.value
  }
}

export interface BatchUpdateOperation {
  readonly type: "set" | "add" | "multiply"
  readonly value: number
}

export const batchUpdateNoteVelocity =
  (operation: BatchUpdateOperation): NoteTransform =>
  (note) => ({
    ...note,
    velocity: clamp(
      Math.floor(applyOperation(operation, note.velocity)),
      1,
      127,
    ),
  })
