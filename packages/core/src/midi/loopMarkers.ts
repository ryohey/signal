import type { AnyEvent } from "midifile-ts"
import type { Loop, TrackEvent } from "../entities"
import { addDeltaTime } from "./toRawEvents"
import { addTick } from "./toTrackEvents"

// MIDI files have no standard for loops. These marker texts are a convention
// that many players and games follow. Some of them compare upper and lower case.
const LOOP_START = "loopStart"
const LOOP_END = "loopEnd"

const isMarker = (e: object, text: string) =>
  "subtype" in e &&
  e.subtype === "marker" &&
  "text" in e &&
  typeof e.text === "string" &&
  e.text.trim().toLowerCase() === text.toLowerCase()

/**
 * Takes the loop out of the markers of a file. Without a usable loop, the
 * markers stay in the tracks as they are.
 */
export const extractLoop = (
  tracks: AnyEvent[][],
): { loop: Loop | null; tracks: AnyEvent[][] } => {
  const tickedTracks = tracks.map(addTick<AnyEvent>)
  const events = tickedTracks.flat().sort((a, b) => a.tick - b.tick)
  const start = events.find((e) => isMarker(e, LOOP_START))
  const end = events.find(
    (e) => isMarker(e, LOOP_END) && e.tick > (start?.tick ?? 0),
  )
  if (start === undefined && end === undefined) {
    return { loop: null, tracks }
  }
  // Like other players, take the start or the end of the song for a missing one
  const loop = {
    begin: start?.tick ?? 0,
    end: end?.tick ?? events[events.length - 1].tick,
  }
  if (loop.begin >= loop.end) {
    return { loop: null, tracks }
  }
  return {
    loop,
    tracks: tickedTracks.map(
      (track) =>
        addDeltaTime(
          track.filter(
            (e) => !isMarker(e, LOOP_START) && !isMarker(e, LOOP_END),
          ),
        ) as AnyEvent[],
    ),
  }
}

/** An empty loop does not repeat, and could hang other players. */
export const loopToMarkers = (loop: Loop | null): TrackEvent[] =>
  loop === null || loop.begin >= loop.end
    ? []
    : [
        { tick: loop.begin, text: LOOP_START },
        { tick: loop.end, text: LOOP_END },
      ].map((e) => ({ ...e, id: -1, type: "meta", subtype: "marker" }))
