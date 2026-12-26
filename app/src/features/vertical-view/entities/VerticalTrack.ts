import {
  isNoteEvent,
  type Song,
  type Track,
  type TrackColor,
  type TrackId,
} from "@signal-app/core"

export interface VerticalNote {
  readonly tick: number
  readonly duration: number
  readonly noteNumber: number
}

export interface VerticalTrack {
  readonly id: TrackId
  readonly color: TrackColor | undefined
  readonly notes: readonly VerticalNote[] // sorted by tick
}

const getNotes = (track: Track): VerticalNote[] =>
  track.events
    .filter(isNoteEvent)
    .map(({ tick, duration, noteNumber }) => ({ tick, duration, noteNumber }))
    .sort((a, b) => a.tick - b.tick)

/**
 * The tracks that can be played on a keyboard. The keys of a rhythm track are
 * drums, so it is left out.
 */
export const getVerticalTracks = (song: Song): readonly VerticalTrack[] =>
  song.tracks
    .filter((track) => !track.isConductorTrack && !track.isRhythmTrack)
    .map((track) => ({
      id: track.id,
      color: track.color,
      notes: getNotes(track),
    }))
