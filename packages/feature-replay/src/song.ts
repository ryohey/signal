import { type AnyEvent, read, write } from "midifile-ts"
import { z } from "zod"

// Songs are written as JSON in the feature map so that they can be reviewed,
// and turned into MIDI only when the app opens them.

const noteSchema = z.strictObject({
  tick: z.int().min(0),
  pitch: z.int().min(0).max(127),
  duration: z.int().min(1),
  velocity: z.int().min(1).max(127).default(100),
})

const tempoSchema = z.strictObject({
  tick: z.int().min(0),
  bpm: z.number().positive(),
})

export const songFileSchema = z.strictObject({
  timebase: z.int().positive().default(480),
  tempo: z.array(tempoSchema).min(1),
  tracks: z
    .array(
      z.strictObject({
        name: z.string().min(1),
        channel: z.int().min(0).max(15),
        notes: z.array(noteSchema),
        controls: z
          .array(
            z.strictObject({
              tick: z.int().min(0),
              controller: z.int().min(0).max(127),
              value: z.int().min(0).max(127),
            }),
          )
          .default([]),
      }),
    )
    .min(1),
})

export type SongFile = z.infer<typeof songFileSchema>

export type NoteState = {
  tick: number
  pitch: number
  duration: number
  velocity: number
}
export type ControlState = { tick: number; kind: string; value: number }
export type TempoState = { tick: number; bpm: number }
export type TrackState = {
  name: string
  notes: NoteState[]
  controls: ControlState[]
}
export type SongState = { tempo: TempoState[]; tracks: TrackState[] }

type TimedEvent = { tick: number; order: number; event: AnyEvent }

const toDeltaTimes = (events: TimedEvent[]): AnyEvent[] => {
  const sorted = [...events].sort(
    (a, b) => a.tick - b.tick || a.order - b.order,
  )
  let lastTick = 0
  return sorted.map(({ tick, event }) => {
    const deltaTime = tick - lastTick
    lastTick = tick
    return { ...event, deltaTime }
  })
}

const endOfTrack: AnyEvent = {
  deltaTime: 0,
  type: "meta",
  subtype: "endOfTrack",
}

export const songFileToMidi = (song: SongFile): Uint8Array => {
  const conductor = toDeltaTimes([
    {
      tick: 0,
      order: 0,
      event: {
        deltaTime: 0,
        type: "meta",
        subtype: "timeSignature",
        numerator: 4,
        denominator: 4,
        metronome: 24,
        thirtyseconds: 8,
      },
    },
    ...song.tempo.map(
      ({ tick, bpm }): TimedEvent => ({
        tick,
        order: 1,
        event: {
          deltaTime: 0,
          type: "meta",
          subtype: "setTempo",
          microsecondsPerBeat: Math.round(60_000_000 / bpm),
        },
      }),
    ),
  ])
  const tracks = song.tracks.map((track) =>
    toDeltaTimes([
      {
        tick: 0,
        order: 0,
        event: {
          deltaTime: 0,
          type: "meta",
          subtype: "trackName",
          text: track.name,
        },
      },
      {
        tick: 0,
        order: 1,
        event: {
          deltaTime: 0,
          type: "channel",
          subtype: "programChange",
          channel: track.channel,
          value: 0,
        },
      },
      ...track.controls.map(
        ({ tick, controller, value }): TimedEvent => ({
          tick,
          order: 1,
          event: {
            deltaTime: 0,
            type: "channel",
            subtype: "controller",
            channel: track.channel,
            controllerType: controller,
            value,
          },
        }),
      ),
      ...track.notes.flatMap(
        ({ tick, pitch, duration, velocity }): TimedEvent[] => [
          {
            tick,
            order: 3,
            event: {
              deltaTime: 0,
              type: "channel",
              subtype: "noteOn",
              channel: track.channel,
              noteNumber: pitch,
              velocity,
            },
          },
          {
            tick: tick + duration,
            // a note ending where the next one starts must end first
            order: 2,
            event: {
              deltaTime: 0,
              type: "channel",
              subtype: "noteOff",
              channel: track.channel,
              noteNumber: pitch,
              velocity: 0,
            },
          },
        ],
      ),
    ]),
  )
  return write(
    [conductor, ...tracks].map((events) => [...events, endOfTrack]),
    song.timebase,
  )
}

const round2 = (value: number) => Math.round(value * 100) / 100

const compareBy =
  <T>(...keys: ((item: T) => number | string)[]) =>
  (a: T, b: T) => {
    for (const key of keys) {
      const x = key(a)
      const y = key(b)
      if (x !== y) {
        return x < y ? -1 : 1
      }
    }
    return 0
  }

// What the user would call the content of the song, independent of event
// order or ids, so two versions of the app can be compared.
export const midiToSongState = (midi: Uint8Array): SongState => {
  const { tracks } = read(midi)
  const tempo: TempoState[] = []

  const trackStates = tracks.map((events): TrackState => {
    const state: TrackState = { name: "", notes: [], controls: [] }
    const openNotes: NoteState[] = []
    let tick = 0

    for (const event of events) {
      tick += event.deltaTime
      if (event.type === "meta") {
        if (event.subtype === "setTempo") {
          tempo.push({
            tick,
            bpm: round2(60_000_000 / event.microsecondsPerBeat),
          })
        } else if (event.subtype === "trackName") {
          state.name = event.text
        }
        continue
      }
      if (event.type !== "channel") {
        continue
      }
      switch (event.subtype) {
        case "noteOn":
          openNotes.push({
            tick,
            pitch: event.noteNumber,
            duration: 0,
            velocity: event.velocity,
          })
          break
        case "noteOff": {
          const index = openNotes.findIndex((n) => n.pitch === event.noteNumber)
          if (index >= 0) {
            const [note] = openNotes.splice(index, 1)
            state.notes.push({ ...note, duration: tick - note.tick })
          }
          break
        }
        case "controller":
          state.controls.push({
            tick,
            kind: `controller ${event.controllerType}`,
            value: event.value,
          })
          break
        case "programChange":
        case "pitchBend":
          state.controls.push({ tick, kind: event.subtype, value: event.value })
          break
        default:
          break
      }
    }

    state.notes.sort(
      compareBy(
        (n) => n.tick,
        (n) => n.pitch,
        (n) => n.duration,
        (n) => n.velocity,
      ),
    )
    state.controls.sort(
      compareBy(
        (c) => c.tick,
        (c) => c.kind,
        (c) => c.value,
      ),
    )
    return state
  })

  return {
    tempo: tempo.sort(
      compareBy(
        (t) => t.tick,
        (t) => t.bpm,
      ),
    ),
    tracks: trackStates,
  }
}

const describeItems = (state: SongState): string[] => [
  ...state.tempo.map((t) => `tempo ${JSON.stringify(t)}`),
  ...state.tracks.flatMap((track, index) => {
    const label = track.name === "" ? `#${index}` : track.name
    return [
      `track ${label}`,
      ...track.notes.map((n) => `${label}: note ${JSON.stringify(n)}`),
      ...track.controls.map((c) => `${label}: control ${JSON.stringify(c)}`),
    ]
  }),
]

// Lines prefixed with "-" (only in `before`) or "+" (only in `after`).
export const diffSongStates = (
  before: SongState,
  after: SongState,
): string[] => {
  const removed = describeItems(before)
  const added: string[] = []
  for (const item of describeItems(after)) {
    const index = removed.indexOf(item)
    if (index >= 0) {
      removed.splice(index, 1)
    } else {
      added.push(item)
    }
  }
  return [...removed.map((l) => `- ${l}`), ...added.map((l) => `+ ${l}`)]
}
