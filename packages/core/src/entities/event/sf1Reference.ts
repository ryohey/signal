import {
  formatMidiText,
  type InstrumentReference,
  parseMidiText,
} from "@signal-app/sf1"
import type { TextEvent } from "midifile-ts"
import type { TrackEvent, TrackEventOf } from "./TrackEvent"

/**
 * A text event that chooses an instrument of sf1 (https://soundfont.one), such
 * as "sf1:fluidr3/harp@sha256:… channel=1". It acts like a program change, and
 * wins over a program change on the same tick.
 */
export type SF1ReferenceEvent = TrackEventOf<TextEvent>

const parse = (e: TrackEvent) =>
  "subtype" in e && e.subtype === "text" && e.text.startsWith("sf1:")
    ? parseMidiText(e.text)
    : null

export const isSF1ReferenceEvent = (e: TrackEvent): e is SF1ReferenceEvent =>
  parse(e) !== null

export const getSF1Reference = (
  e: TrackEvent,
): InstrumentReference | undefined => parse(e)?.reference

// The channel of a track can change, so the number in the text only counts
// when a file is read. It is written again when a file is saved.
export const createSF1ReferenceText = (
  reference: InstrumentReference,
  channel: number,
) => formatMidiText({ reference, channel: channel + 1 })
