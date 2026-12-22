import { z } from "zod"

// The vocabulary of operation logs. Every object is strict on purpose: pixel
// coordinates and CSS selectors have no place to go, so a log cannot depend on
// the layout of one version of the app.

const tick = z.int().min(0)
const pitch = z.int().min(0).max(127)
const bpm = z.number().min(0)
const modifiers = z.array(z.enum(["Shift", "Mod", "Alt"])).optional()
// held for the whole gesture
const hold = modifiers
// pressed only after the button is down, which can mean something else
const holdWhileMoving = modifiers

const pianoRollPoint = z.strictObject({ tick, pitch })
const notePoint = z.strictObject({
  tick,
  pitch,
  part: z.enum(["left", "center", "right"]).default("center"),
})
const arrangePoint = z.strictObject({ tick, track: z.string() })
const tempoPoint = z.strictObject({ tick, bpm })
const tempoItem = z.strictObject({ tick })

const clickSchema = z.discriminatedUnion("on", [
  z.strictObject({
    do: z.literal("click"),
    on: z.literal("pianoRoll"),
    at: pianoRollPoint,
    hold,
  }),
  z.strictObject({
    do: z.literal("click"),
    on: z.literal("pianoRoll.note"),
    at: notePoint,
    hold,
  }),
  z.strictObject({
    do: z.literal("click"),
    on: z.literal("arrange"),
    at: arrangePoint,
    hold,
  }),
  z.strictObject({
    do: z.literal("click"),
    on: z.literal("tempo"),
    at: tempoPoint,
    hold,
  }),
  z.strictObject({
    do: z.literal("click"),
    on: z.literal("tempo.point"),
    at: tempoItem,
    hold,
  }),
])

const dragSchema = z.discriminatedUnion("on", [
  z.strictObject({
    do: z.literal("drag"),
    on: z.literal("pianoRoll"),
    from: pianoRollPoint,
    to: pianoRollPoint,
    hold,
    holdWhileMoving,
  }),
  z.strictObject({
    do: z.literal("drag"),
    on: z.literal("pianoRoll.note"),
    from: notePoint,
    to: z.strictObject({ tick, pitch: pitch.optional() }),
    hold,
    holdWhileMoving,
  }),
  z.strictObject({
    do: z.literal("drag"),
    on: z.literal("arrange"),
    from: arrangePoint,
    to: arrangePoint,
    hold,
    holdWhileMoving,
  }),
  z.strictObject({
    do: z.literal("drag"),
    on: z.literal("tempo"),
    from: tempoPoint,
    to: tempoPoint,
    hold,
    holdWhileMoving,
  }),
  z.strictObject({
    do: z.literal("drag"),
    on: z.literal("tempo.point"),
    from: tempoItem,
    to: z.strictObject({ tick, bpm: bpm.optional() }),
    hold,
    holdWhileMoving,
  }),
])

const doSchema = z.discriminatedUnion("do", [
  z.strictObject({ do: z.literal("open"), song: z.string() }),
  z.strictObject({
    do: z.literal("screen"),
    name: z.enum(["pianoRoll", "arrange", "tempo"]),
  }),
  z.strictObject({
    do: z.literal("tool"),
    name: z.enum(["pencil", "selection"]),
  }),
  clickSchema,
  dragSchema,
  z.strictObject({
    do: z.literal("wheel"),
    on: z.literal("tempo"),
    at: tempoPoint,
    direction: z.enum(["up", "down"]),
  }),
  z.strictObject({ do: z.literal("key"), keys: z.string().min(1) }),
  z.strictObject({
    do: z.literal("input"),
    on: z.literal("transport.tempo"),
    value: z.number(),
  }),
])

const noteState = z.strictObject({
  tick,
  pitch,
  duration: z.int(),
  velocity: z.int().optional(),
})

const seeSchema = z.discriminatedUnion("see", [
  z.strictObject({
    see: z.literal("song.notes"),
    track: z.string(),
    is: z.array(noteState),
  }),
  z.strictObject({
    see: z.literal("song.controls"),
    track: z.string(),
    is: z.array(z.strictObject({ tick, kind: z.string(), value: z.number() })),
  }),
  z.strictObject({
    see: z.literal("song.trackNames"),
    is: z.array(z.string()),
  }),
  z.strictObject({
    see: z.literal("song.tempo"),
    is: z.array(tempoPoint),
    // the graph is drawn in pixels, so a dragged tempo is never exact
    within: z.strictObject({ bpm: z.number().min(0) }).optional(),
  }),
])

export const stepSchema = z.union([doSchema, seeSchema])

export type DoStep = z.infer<typeof doSchema>
export type SeeStep = z.infer<typeof seeSchema>
export type Step = z.infer<typeof stepSchema>
export type PointerStep = Extract<DoStep, { do: "click" | "drag" | "wheel" }>

export const isSeeStep = (step: Step): step is SeeStep => "see" in step

export const parseStep = (json: string): Step => {
  const value: unknown = JSON.parse(json)
  // Validating against the matching branch only keeps the error readable.
  const schema =
    typeof value === "object" && value !== null && "see" in value
      ? seeSchema
      : doSchema
  const result = schema.safeParse(value)
  if (!result.success) {
    throw new Error(
      `not in the vocabulary: ${json}\n${z.prettifyError(result.error)}`,
    )
  }
  return result.data
}

export const parseLog = (text: string): Step[] =>
  text.split("\n").flatMap((line, index) => {
    if (line.trim() === "") {
      return []
    }
    try {
      return [parseStep(line)]
    } catch (e) {
      throw new Error(`line ${index + 1}: ${(e as Error).message}`)
    }
  })

export const formatLog = (steps: readonly Step[]): string =>
  steps.map((step) => `${JSON.stringify(step)}\n`).join("")
