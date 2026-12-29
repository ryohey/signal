import { z } from "zod"

// The vocabulary of operation logs. Every object is strict on purpose: pixel
// coordinates and CSS selectors have no place to go, so a log cannot depend on
// the layout of one version of the app.

const tick = z.int().min(0)
const pitch = z.int().min(0).max(127)
const bpm = z.number().min(0)
const value = z.int().min(0)
const track = z.string().min(1)
const modifiers = z.array(z.enum(["Shift", "Mod", "Alt"])).optional()

const pianoRollPoint = z.strictObject({ tick, pitch })
const notePoint = z.strictObject({
  tick,
  pitch,
  part: z.enum(["left", "center", "right"]).default("center"),
})
const arrangePoint = z.strictObject({ tick, track })
const tempoPoint = z.strictObject({ tick, bpm })
const valuePoint = z.strictObject({ tick, value })
const onlyTick = z.strictObject({ tick })
const onlyPitch = z.strictObject({ pitch })
const onlyTrack = z.strictObject({ track })
const cell = z.strictObject({
  row: z.int().min(1),
  column: z.enum(["Tick", "Event", "Number", "Duration", "Value"]),
})
const named = z.strictObject({
  name: z.string().min(1),
  index: z.int().min(1).optional(),
})
const field = z.strictObject({
  name: z.string().min(1).optional(),
  index: z.int().min(1).optional(),
})

// Buttons and fields that show no text, or a text that changes.
export const WIDGETS = [
  "transport.rewind",
  "transport.stop",
  "transport.play",
  "transport.record",
  "transport.fastForward",
  "transport.loop",
  "transport.metronome",
  "transport.tempo",
  "transport.position",
  "toolbar.trackList",
  "toolbar.trackName",
  "toolbar.eventList",
  "toolbar.instrument",
  "toolbar.volume",
  "toolbar.pan",
  "toolbar.menu",
  "toolbar.undo",
  "toolbar.redo",
  "toolbar.hand",
  "toolbar.pencil",
  "toolbar.resize",
  "toolbar.selection",
  "toolbar.lane",
  "toolbar.delete",
  "toolbar.cut",
  "toolbar.copy",
  "toolbar.paste",
  "toolbar.duplicate",
  "toolbar.edit",
  "toolbar.quantize",
  "toolbar.quantizeValue",
  "toolbar.autoScroll",
  "eventList.add",
  "quantize.up",
  "quantize.down",
  "control.pencil",
  "control.line",
  "control.curve",
  "control.curveMenu",
  "control.settings",
  "scrollbar.horizontal.back",
  "scrollbar.horizontal.forward",
  "scrollbar.horizontal.zoomIn",
  "scrollbar.horizontal.zoomOut",
  "scrollbar.horizontal.resetZoom",
  "scrollbar.vertical.back",
  "scrollbar.vertical.forward",
  "scrollbar.vertical.zoomIn",
  "scrollbar.vertical.zoomOut",
  "scrollbar.vertical.resetZoom",
  "dialog.dropdown",
  "settings.bluetooth",
] as const

export const TRACK_WIDGETS = [
  "trackList",
  "trackList.icon",
  "trackList.solo",
  "trackList.mute",
  "trackList.ghost",
  "trackList.channel",
] as const

export const SHARE_SERVICES = [
  "X",
  "Facebook",
  "WhatsApp",
  "VK",
  "Weibo",
  "Email",
] as const

const place = <N extends string, S extends z.ZodType>(on: N, at: S) =>
  z.strictObject({ on: z.literal(on), at })

// Things in the page, as opposed to places that are drawn on a canvas.
const elementSchema = z.discriminatedUnion("on", [
  z.strictObject({ on: z.enum(WIDGETS) }),
  z.strictObject({ on: z.enum(TRACK_WIDGETS), at: onlyTrack }),
  place("text", named),
  place("field", field),
  place("eventList", cell),
  place("cloudFile.menu", named),
  place("settings.remove", named),
  place("shareButton", z.strictObject({ service: z.enum(SHARE_SERVICES) })),
  place("colorPicker", z.strictObject({ index: z.int().min(1) })),
])
export type ElementTarget = z.infer<typeof elementSchema>

const pointSchema = z.discriminatedUnion("on", [
  place("pianoRoll", pianoRollPoint),
  place("pianoRoll.note", notePoint),
  place("pianoRoll.instrument", onlyTick),
  place("pianoKeys", onlyPitch),
  place("ruler", onlyTick),
  place("ruler.timeSignature", onlyTick),
  place("control", valuePoint),
  place("control.point", onlyTick),
  place("velocity", valuePoint),
  place("velocity.note", valuePoint),
  place("arrange", arrangePoint),
  place("arrange.track", onlyTrack),
  place("tempo", tempoPoint),
  place("tempo.point", onlyTick),
])
export type PointTarget = z.infer<typeof pointSchema>

const button = z.enum(["right", "middle"]).optional()

// The mouse is used if no fingers are given.
const clickFields = {
  button,
  fingers: z.literal(1).optional(),
  times: z.literal(2).optional(),
  hold: modifiers,
}

// `hold` is held for the whole gesture. `holdWhileMoving` is pressed only
// after the button is down, which can mean something else.
const drag = <N extends string, F extends z.ZodType, T extends z.ZodType>(
  on: N,
  from: F,
  to: T,
) =>
  z.strictObject({
    do: z.literal("drag"),
    on: z.literal(on),
    from,
    to,
    button,
    fingers: z.union([z.literal(1), z.literal(2)]).optional(),
    hold: modifiers,
    holdWhileMoving: modifiers,
    // seconds to stay at the end before letting go
    restAtEnd: z.number().positive().optional(),
  })

const dragSchemas = [
  drag("pianoRoll", pianoRollPoint, pianoRollPoint),
  drag(
    "pianoRoll.note",
    notePoint,
    z.strictObject({ tick, pitch: pitch.optional() }),
  ),
  drag("pianoRoll.instrument", onlyTick, onlyTick),
  drag("pianoKeys", onlyPitch, onlyPitch),
  drag("ruler", onlyTick, onlyTick),
  drag("ruler.timeSignature", onlyTick, onlyTick),
  drag("control", valuePoint, valuePoint),
  drag(
    "control.point",
    onlyTick,
    z.strictObject({ tick, value: value.optional() }),
  ),
  drag("velocity", valuePoint, valuePoint),
  drag("velocity.note", valuePoint, valuePoint),
  drag("arrange", arrangePoint, arrangePoint),
  drag("tempo", tempoPoint, tempoPoint),
  drag("tempo.point", onlyTick, z.strictObject({ tick, bpm: bpm.optional() })),
  drag("trackList", onlyTrack, onlyTrack),
  drag("text", named, named),
] as const
export type DragStep = z.infer<(typeof dragSchemas)[number]>

const wheelFields = {
  do: z.literal("wheel"),
  direction: z.enum(["up", "down", "left", "right"]),
  notches: z.int().min(1).optional(),
  hold: modifiers,
}
const wheel = <N extends string, S extends z.ZodType>(on: N, at: S) =>
  z.strictObject({ ...wheelFields, on: z.literal(on), at })

const wheelSchemas = [
  wheel("pianoRoll", pianoRollPoint),
  wheel("control", valuePoint),
  wheel("arrange", arrangePoint),
  wheel("tempo", tempoPoint),
  z.strictObject({
    ...wheelFields,
    on: z.enum(["toolbar.quantizeValue", "control.curve"]),
  }),
] as const
export type WheelStep = z.infer<(typeof wheelSchemas)[number]>

// Two fingers that move apart, or together if `scale` is below 1.
const pinch = <N extends string, S extends z.ZodType>(on: N, at: S) =>
  z.strictObject({
    do: z.literal("pinch"),
    on: z.literal(on),
    at,
    direction: z.enum(["horizontal", "vertical"]),
    scale: z.number().positive(),
  })

const pinchSchemas = [
  pinch("pianoRoll", pianoRollPoint),
  pinch("control", valuePoint),
  pinch("velocity", valuePoint),
  pinch("arrange", arrangePoint),
  pinch("tempo", tempoPoint),
] as const
export type PinchStep = z.infer<(typeof pinchSchemas)[number]>

const inputFields = {
  do: z.literal("input"),
  value: z.union([z.string(), z.number()]),
  // how the field is left: by clicking elsewhere unless a key is given
  finish: z.enum(["Enter", "Escape", "Tab"]).optional(),
}
const inputSchemas = [
  z.strictObject({
    ...inputFields,
    on: z.enum([
      "transport.tempo",
      "toolbar.volume",
      "toolbar.pan",
      "toolbar.trackName",
    ]),
  }),
  z.strictObject({ ...inputFields, on: z.literal("field"), at: field }),
  z.strictObject({ ...inputFields, on: z.literal("eventList"), at: cell }),
] as const
export type InputStep = z.infer<(typeof inputSchemas)[number]>

// The order of the fields is the order in which a log is written.
const clickSchemas = [...pointSchema.options, ...elementSchema.options].map(
  ({ shape }) =>
    z.strictObject({ do: z.literal("click"), ...shape, ...clickFields }),
)
export type ClickStep = (PointTarget | ElementTarget) & {
  do: "click"
  button?: "right" | "middle" | undefined
  fingers?: 1 | undefined
  times?: 2 | undefined
  hold?: ("Shift" | "Mod" | "Alt")[] | undefined
}

// These cost time or change what the app shows, so logs have to ask for them:
// the sounds the app comes with, a Bluetooth keyboard, the desktop app, a
// browser that only has WebGL 1, a computer without a MIDI keyboard, the screen
// of a phone
export const EXTRAS = [
  "soundFont",
  "bluetooth",
  "desktop",
  "webgl1",
  "noMidiInput",
  "phone",
] as const
export type Extra = (typeof EXTRAS)[number]

export const DESKTOP_MENU = [
  "New",
  "Open",
  "Save",
  "Save As",
  "Rename",
  "Import",
  "Export WAV",
  "Export MP3",
  "Settings",
  "Undo",
  "Redo",
  "Cut",
  "Copy",
  "Paste",
  "Duplicate",
  "Delete",
  "Select All",
  "Select Next Note",
  "Select Previous Note",
  "Octave Up",
  "Octave Down",
  "Transpose",
  "Quantize",
  "Humanize",
  "Velocity",
  "Help",
] as const
export type DesktopMenuItem = (typeof DESKTOP_MENU)[number]

const simpleSchemas = [
  z.strictObject({
    do: z.literal("open"),
    song: z.string(),
    // do not save the song after every step, only when it is checked
    keepUnsaved: z.literal(true).optional(),
    // what else there is besides the page, see EXTRAS
    with: z.array(z.enum(EXTRAS)).min(1).optional(),
  }),
  // an item of the menu bar of the desktop app
  z.strictObject({ do: z.literal("desktopMenu"), name: z.enum(DESKTOP_MENU) }),
  // a double click on the file in the file manager
  z.strictObject({ do: z.literal("openFromDesktop"), song: z.string() }),
  z.strictObject({ do: z.literal("closeWindow") }),
  // the SoundFont that the next file dialog returns
  z.strictObject({ do: z.literal("chooseSoundFont"), name: z.string().min(1) }),
  z.strictObject({
    do: z.literal("screen"),
    name: z.enum(["pianoRoll", "arrange", "tempo"]),
  }),
  z.strictObject({
    do: z.literal("tool"),
    name: z.enum(["pencil", "selection"]),
  }),
  z.strictObject({ do: z.literal("key"), keys: z.string().min(1) }),
  z.strictObject({
    do: z.literal("wait"),
    seconds: z.number().positive().max(60),
  }),
  // the file that the next file dialog returns
  z.strictObject({ do: z.literal("chooseFile"), song: z.string() }),
  z.strictObject({ do: z.literal("cancelFileDialog") }),
  z.strictObject({ do: z.literal("dropFile"), song: z.string() }),
  // the answer to the next confirmation of the browser, OK if not given
  z.strictObject({
    do: z.literal("answer"),
    with: z.enum(["ok", "cancel"]),
  }),
  z.strictObject({ do: z.literal("reload") }),
  // who signs in at the next sign-in window, which is closed if not given
  z.strictObject({ do: z.literal("account"), name: z.string().min(1) }),
  // a key of a connected MIDI keyboard
  z.strictObject({
    do: z.literal("midiKey"),
    pitch,
    velocity: z.int().min(1).max(127).default(100),
    channel: z.int().min(1).max(16).default(1),
    seconds: z.number().positive().max(10),
    on: z.literal("bluetooth").optional(),
  }),
] as const

export type SimpleStep = z.infer<(typeof simpleSchemas)[number]>
export type DoStep =
  SimpleStep | ClickStep | DragStep | WheelStep | PinchStep | InputStep
export type PointerStep = Extract<
  ClickStep | DragStep | WheelStep | PinchStep,
  { on: PointTarget["on"] }
>

const noteState = z.strictObject({
  tick,
  pitch,
  duration: z.int(),
  velocity: z.int().optional(),
})
// Graphs are drawn in pixels, so a dragged value is never exact.
const within = z.record(z.string(), z.number().min(0)).optional()
const shownValue = z.union([z.string(), z.number(), z.boolean(), z.null()])

const seeSchemas = [
  z.strictObject({
    see: z.literal("song.notes"),
    track,
    is: z.array(noteState),
    within,
  }),
  z.strictObject({
    see: z.literal("song.controls"),
    track,
    is: z.array(z.strictObject({ tick, kind: z.string(), value: z.number() })),
    within,
  }),
  z.strictObject({
    see: z.literal("song.trackNames"),
    is: z.array(z.string()),
  }),
  z.strictObject({
    see: z.literal("song.tracks"),
    is: z.array(
      z.strictObject({
        name: z.string(),
        channel: z.int().nullable(),
        color: z.string().nullable(),
      }),
    ),
  }),
  z.strictObject({
    see: z.literal("song.tempo"),
    is: z.array(tempoPoint),
    within,
  }),
  z.strictObject({
    see: z.literal("song.timeSignatures"),
    is: z.array(z.strictObject({ tick, beats: z.string() })),
  }),
  z.strictObject({
    see: z.literal("screen"),
    is: z.enum(["pianoRoll", "arrange", "tempo"]),
  }),
  z.strictObject({
    see: z.literal("view"),
    is: z.strictObject({
      fromTick: z.number(),
      toTick: z.number(),
      highestPitch: z.number().optional(),
      lowestPitch: z.number().optional(),
    }),
    within,
  }),
  z.strictObject({
    see: z.literal("loop"),
    is: z.strictObject({
      begin: z.number().nullable(),
      end: z.number().nullable(),
    }),
    within,
  }),
  z.strictObject({ see: z.literal("dialog"), is: z.string().nullable() }),
  // the names of the items that can be chosen now
  z.strictObject({ see: z.literal("menu"), is: z.array(z.string()) }),
  z.strictObject({
    see: z.literal("visible"),
    text: z.string().min(1),
    is: z.boolean(),
  }),
  z.strictObject({
    see: z.literal("eventList"),
    is: z.array(z.array(z.string())),
  }),
  // what was sent to the connected MIDI device since the last such check
  z.strictObject({
    see: z.literal("played.notes"),
    is: z.array(
      z.strictObject({
        at: z.number(),
        pitch,
        seconds: z.number().nullable(),
        channel: z.int(),
        velocity: z.int().optional(),
      }),
    ),
    within,
  }),
  z.strictObject({
    see: z.literal("played.controls"),
    is: z.array(
      z.strictObject({ kind: z.string(), value: z.number(), channel: z.int() }),
    ),
  }),
  // confirmations and alerts since the last such check
  z.strictObject({ see: z.literal("messages"), is: z.array(z.string()) }),
  // addresses of the windows opened since the last such check
  z.strictObject({ see: z.literal("opened"), is: z.array(z.string()) }),
  // the text that was copied last
  z.strictObject({ see: z.literal("copied"), is: z.string() }),
  // names in the dialog of cloud files, from top to bottom
  z.strictObject({ see: z.literal("cloudFiles"), is: z.array(z.string()) }),
  z.strictObject({
    see: z.literal("window"),
    is: z.enum(["open", "closed"]),
  }),
  // the last file with sound that was exported
  z.strictObject({
    see: z.literal("exportedSound"),
    is: z.strictObject({
      name: z.string(),
      seconds: z.number(),
      sampleRate: z.int(),
      channels: z.int(),
      // the average, in decibels below the maximum. Null for silence
      level: z.number().nullable(),
    }),
    within,
  }),
  // files written since the last such check
  z.strictObject({
    see: z.literal("files"),
    is: z.array(
      z.strictObject({
        how: z.enum(["overwrite", "saveAs", "download"]),
        name: z.string(),
      }),
    ),
  }),
] as const

const seeColorSchemas = [...pointSchema.options, ...elementSchema.options].map(
  ({ shape }) =>
    z.strictObject({ see: z.literal("color"), ...shape, is: z.string() }),
)
const seeValueSchemas = elementSchema.options.map(({ shape }) =>
  z.strictObject({ see: z.literal("value"), ...shape, is: shownValue }),
)
export type SeeValueStep = ElementTarget & {
  see: "value"
  is: string | number | boolean | null
}

export type SeeColorStep = (PointTarget | ElementTarget) & {
  see: "color"
  is: string
}

export type SeeStep =
  z.infer<(typeof seeSchemas)[number]> | SeeValueStep | SeeColorStep
export type SeeKind = SeeStep["see"]
export type Step = DoStep | SeeStep

export const SEE_KINDS: readonly string[] = [
  ...seeSchemas.map((s) => s.shape.see.value),
  "value",
  "color",
]

export const extrasOf = (steps: readonly Step[]): readonly Extra[] => {
  const [first] = steps
  return first !== undefined && "do" in first && first.do === "open"
    ? (first.with ?? [])
    : []
}

// Pictures take time, so nothing is drawn unless a log looks at it.
export const needsDrawing = (steps: readonly Step[]): boolean =>
  steps.some((s) => "see" in s && s.see === "color")

export const usesTouch = (step: Step): boolean =>
  "do" in step &&
  (step.do === "pinch" || ("fingers" in step && step.fingers !== undefined))

// These steps only work while the Firebase emulators are running.
export const needsCloud = (steps: readonly Step[]): boolean =>
  steps.some((s) => "do" in s && s.do === "account")

export const isSeeStep = (step: Step): step is SeeStep => "see" in step

const POINTS: readonly string[] = pointSchema.options.map(
  (option) => option.shape.on.value,
)

export const isElementTarget = (target: {
  on: string
}): target is ElementTarget => !POINTS.includes(target.on)

const ofPlace = <S extends { shape: { on: z.ZodType } }>(
  schemas: readonly S[],
  on: unknown,
): S => {
  const schema = schemas.find((s) => s.shape.on.safeParse(on).success)
  if (schema === undefined) {
    throw new Error(`there is no such thing on ${JSON.stringify(on)}`)
  }
  return schema
}

// A union would report the errors of every branch. Validating against the one
// that is meant keeps the message readable.
type AnyStep = { do?: unknown; see?: unknown; on?: unknown }

const schemaFor = (step: AnyStep): z.ZodType => {
  switch (step.do) {
    case "click":
      return ofPlace(clickSchemas, step.on)
    case "drag":
      return ofPlace<(typeof dragSchemas)[number]>(dragSchemas, step.on)
    case "wheel":
      return ofPlace<(typeof wheelSchemas)[number]>(wheelSchemas, step.on)
    case "pinch":
      return ofPlace<(typeof pinchSchemas)[number]>(pinchSchemas, step.on)
    case "input":
      return ofPlace<(typeof inputSchemas)[number]>(inputSchemas, step.on)
  }
  if (step.see === "color") {
    return ofPlace<(typeof seeColorSchemas)[number]>(seeColorSchemas, step.on)
  }
  if (step.see === "value") {
    return ofPlace(seeValueSchemas, step.on)
  }
  const schema =
    simpleSchemas.find((s) => s.shape.do.value === step.do) ??
    seeSchemas.find((s) => s.shape.see.value === step.see)
  if (schema === undefined) {
    throw new Error("there is no such step")
  }
  return schema
}

const isObject = (value: unknown): value is object =>
  typeof value === "object" && value !== null

export const parseStep = (json: string): Step => {
  try {
    const value: unknown = JSON.parse(json)
    if (!isObject(value)) {
      throw new Error("a step is an object")
    }
    const result = schemaFor(value).safeParse(value)
    if (!result.success) {
      throw new Error(z.prettifyError(result.error))
    }
    if (
      "fingers" in value &&
      ["button", "hold", "holdWhileMoving"].some((key) => key in value)
    ) {
      throw new Error("a finger has no buttons and no keys")
    }
    return result.data as Step
  } catch (e) {
    throw new Error(`not in the vocabulary: ${json}\n${(e as Error).message}`)
  }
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
