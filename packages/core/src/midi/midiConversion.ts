import { groupBy, maxBy, partition } from "lodash-es"
import type {
  AnyEvent,
  EndOfTrackEvent,
  MidiFile,
  StreamSource,
} from "midifile-ts"
import { type AnyEventFeature, emptyTrack, Song, Track } from "../entities"
import { isNotNull } from "../helpers/array"
import { extractLoop, loopToMarkers } from "./loopMarkers"
import { readMidiFile, writeMidiFile } from "./midiFile"
import {
  getSF1ReferenceChannel,
  moveSF1References,
  setSF1ReferenceChannel,
} from "./sf1References"
import { addDeltaTime, toRawEvents } from "./toRawEvents"
import {
  addTick,
  tickedEventsToTrackEvents,
  toTrackEvents,
} from "./toTrackEvents"

const trackFromMidiEvents = (events: AnyEvent[]): Track => {
  const track = new Track()

  const channel = findChannel(events)
  if (channel !== undefined) {
    track.channel = channel
  }
  track.addEvents(toTrackEvents(events))
  track.linkLyrics()

  return track
}

type TickedEvent = ReturnType<typeof addTick<AnyEvent>>[number]

// Lyrics have no channel, so in a file with a single track they belong to the
// channel that has notes at their ticks. Of equal ones, the channel with fewer
// other notes fits better.
const findLyricsChannel = (
  events: readonly TickedEvent[],
): number | undefined => {
  const lyricTicks = new Set(
    events
      .filter((e) => e.type === "meta" && e.subtype === "lyrics")
      .map((e) => e.tick),
  )
  const noteTicks = new Map<number, Set<number>>()
  for (const e of events) {
    if (e.type === "channel" && e.subtype === "noteOn" && e.velocity > 0) {
      const ticks = noteTicks.get(e.channel) ?? new Set()
      noteTicks.set(e.channel, ticks.add(e.tick))
    }
  }
  const candidates = [...noteTicks]
    .map(([channel, ticks]) => {
      const matches = [...ticks].filter((tick) => lyricTicks.has(tick)).length
      return { channel, matches, others: ticks.size - matches }
    })
    .filter(({ matches }) => matches > 0)
  return maxBy(candidates, ({ matches, others }) => matches + 1 / (others + 2))
    ?.channel
}

const tracksFromFormat0Events = (events: AnyEvent[]): Track[] => {
  const tickedEvents = addTick(events)
  const lyricsChannel = findLyricsChannel(tickedEvents)
  const eventsPerChannel = groupBy(tickedEvents, (e) => {
    if ("channel" in e) {
      return e.channel + 1
    }
    if (
      e.type === "meta" &&
      e.subtype === "lyrics" &&
      lyricsChannel !== undefined
    ) {
      return lyricsChannel + 1
    }
    const sf1Channel = getSF1ReferenceChannel(e)
    if (sf1Channel !== undefined) {
      return sf1Channel + 1
    }
    return 0 // conductor track
  })
  const tracks: Track[] = []
  for (const channel of Object.keys(eventsPerChannel)) {
    const events = eventsPerChannel[channel]
    const ch = parseInt(channel, 10)
    while (tracks.length <= ch) {
      const track = new Track()
      // the first one is the conductor track, even if it stays empty
      track.channel = tracks.length > 0 ? tracks.length - 1 : undefined
      tracks.push(track)
    }
    const track = tracks[ch]
    const trackEvents = tickedEventsToTrackEvents(events)
    track.addEvents(trackEvents)
    track.linkLyrics()
  }
  return tracks
}

const findChannel = (events: AnyEvent[]) => {
  const chEvent = events.find((e) => {
    return e.type === "channel"
  })
  if (chEvent !== undefined && "channel" in chEvent) {
    return chEvent.channel
  }
  return undefined
}

const isConductorTrack = (track: AnyEvent[]) => findChannel(track) === undefined

const isConductorEvent = (e: AnyEventFeature) =>
  "subtype" in e && (e.subtype === "timeSignature" || e.subtype === "setTempo")

export const createConductorTrackIfNeeded = (
  tracks: AnyEvent[][],
): AnyEvent[][] => {
  // Find conductor track
  const [conductorTracks, normalTracks] = partition(tracks, isConductorTrack)

  // Create a conductor track if there is no conductor track
  if (conductorTracks.length === 0) {
    conductorTracks.push([])
  }

  const [conductorTrack, ...restTracks] = [
    ...conductorTracks,
    ...normalTracks,
  ].map(addTick)

  const newTracks = restTracks.map((track) =>
    track
      .map((e) => {
        // Collect all conductor events
        if (isConductorEvent(e)) {
          conductorTrack.push(e)
          return null
        }
        return e
      })
      .filter(isNotNull),
  )

  return [conductorTrack, ...newTracks].map(addDeltaTime)
}

const getTracks = (midi: MidiFile): Track[] => {
  switch (midi.header.formatType) {
    case 0:
      return tracksFromFormat0Events(midi.tracks[0])
    case 1:
      return createConductorTrackIfNeeded(moveSF1References(midi.tracks)).map(
        trackFromMidiEvents,
      )
    default:
      throw new Error(`Unsupported midi format ${midi.header.formatType}`)
  }
}

export function songFromMidi(data: StreamSource) {
  const song = new Song()
  const file = readMidiFile(data)
  const { loop, tracks } = extractLoop(file.tracks)
  const midi = { ...file, tracks }

  getTracks(midi).forEach((t) => song.addTrack(t))

  if (song.tracks.length === 1) {
    // Only the conductor track. Like an empty song, it needs a track to edit.
    song.addTrack(emptyTrack(0))
  }

  if (midi.header.formatType === 1 && song.tracks.length > 0) {
    // Use the first track name as the song title
    const name = song.tracks[0].name
    if (name !== undefined) {
      song.name = name
    }
  }

  song.timebase = midi.header.ticksPerBeat
  song.loop = loop

  return song
}

const setChannel =
  (channel: number) =>
  (e: AnyEvent): AnyEvent => {
    if (e.type === "channel") {
      return { ...e, channel }
    }
    return setSF1ReferenceChannel(e, channel)
  }

export function songToMidiEvents(song: Song): AnyEvent[][] {
  const tracks = song.tracks
  const loopTrack = song.conductorTrack ?? tracks[0]
  return tracks.map((t) => {
    const endOfTrack: EndOfTrackEvent = {
      deltaTime: 0,
      type: "meta",
      subtype: "endOfTrack",
    }
    const events =
      t === loopTrack ? [...t.events, ...loopToMarkers(song.loop)] : t.events
    const rawEvents = [...toRawEvents(events), endOfTrack]
    if (t.channel !== undefined) {
      return rawEvents.map(setChannel(t.channel))
    }
    return rawEvents
  })
}

export function songToMidi(song: Song) {
  const rawTracks = songToMidiEvents(song)
  return writeMidiFile(rawTracks, song.timebase)
}
