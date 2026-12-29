import { z } from "zod"

// Extra properties are kept
const NoteSchema = z.looseObject({
  tick: z.number(),
  duration: z.number(),
  noteNumber: z.number(),
  velocity: z.number(),
  lyric: z.string().exactOptional(),
})

export const PianoNotesClipboardDataSchema = z.object({
  type: z.literal("piano_notes"),
  notes: z.array(NoteSchema),
})

export type PianoNotesClipboardData = z.infer<
  typeof PianoNotesClipboardDataSchema
>
