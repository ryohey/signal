import { formatMidiText, parseMidiText } from "@signal-app/sf1"
import { uniq } from "lodash-es"
import type { AnyEvent } from "midifile-ts"
import { addDeltaTime } from "./toRawEvents"
import { addTick } from "./toTrackEvents"

const parse = (e: AnyEvent | ReturnType<typeof addTick<AnyEvent>>[number]) =>
  e.type === "meta" && e.subtype === "text" && e.text.startsWith("sf1:")
    ? parseMidiText(e.text)
    : null

/** MIDI channel, from 0, that a reference to an sf1 instrument is for */
export const getSF1ReferenceChannel = (
  e: Parameters<typeof parse>[0],
): number | undefined => {
  const reference = parse(e)
  return reference === null ? undefined : reference.channel - 1
}

/** Writes the channel into a reference to an sf1 instrument. */
export const setSF1ReferenceChannel = (
  e: AnyEvent,
  channel: number,
): AnyEvent => {
  const reference = parse(e)
  return reference === null
    ? e
    : ({
        ...e,
        text: formatMidiText({ ...reference, channel: channel + 1 }),
      } as AnyEvent)
}

/**
 * Moves the references to sf1 instruments to the track of their channel. In a
 * track that has a single channel, they are for that one whatever they say.
 */
export const moveSF1References = (
  tracks: readonly AnyEvent[][],
): AnyEvent[][] => {
  const channels = tracks.map((track) =>
    uniq(track.flatMap((e) => ("channel" in e ? [e.channel] : []))),
  )
  const newTracks = tracks.map(addTick)
  let isMoved = false

  tracks.forEach((track, trackIndex) => {
    if (
      channels[trackIndex].length === 1 ||
      !track.some((e) => getSF1ReferenceChannel(e) !== undefined)
    ) {
      return
    }
    newTracks[trackIndex] = newTracks[trackIndex].filter((e) => {
      const channel = getSF1ReferenceChannel(e)
      // A track belongs to the channel of its first event
      const target = channels.findIndex((c) => c[0] === channel)
      if (channel === undefined || target === trackIndex) {
        return true
      }
      if (target < 0) {
        // All channels of a track become its first one, which must not get the
        // instrument of another channel
        isMoved ||= channels[trackIndex].length > 0
        return channels[trackIndex].length === 0
      }
      newTracks[target].push(e)
      isMoved = true
      return false
    })
  })
  return isMoved ? newTracks.map(addDeltaTime) : [...tracks]
}
