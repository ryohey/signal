import {
  programChangeMidiEvent,
  type TrackEventOf,
  type TrackId,
} from "@signal-app/core"
import { difference, range } from "lodash-es"
import type { ProgramChangeEvent } from "midifile-ts"
import { useState } from "react"
import { isNotUndefined } from "../../../helpers/array"
import { usePlayer } from "../../../hooks/usePlayer"
import { usePlayerCallback } from "../../../hooks/usePlayerCallback"
import { usePreviewNote } from "../../../hooks/usePreviewNote"
import { useSongCallback } from "../../../hooks/useSongCallback"
import { useTrackCallback } from "../../../hooks/useTrackCallback"
import { useTrackProgramNumber } from "../../../hooks/useTrackProgramNumber"
import { useTrackSelector } from "../../../hooks/useTrackSelector"
import { getCategoryIndex } from "../../../midi/GM"
import { useInsertTrackInstrument } from "./useInsertTrackInstrument"
import { useSetTrackInstrument } from "./useSetTrackInstrument"

// Mount only while the browser is open: the draft program number is
// initialized from the track (or the target event) on mount.
export function useInstrumentBrowser(
  trackId: TrackId,
  targetEvent?: TrackEventOf<ProgramChangeEvent>,
) {
  const isRhythmTrack =
    useTrackSelector(trackId, (track) => track.isRhythmTrack) ?? false
  const currentProgramNumber = useTrackProgramNumber(trackId)
  const channel = useTrackSelector(trackId, (track) => track.channel)
  const setChannel = useTrackCallback(
    trackId,
    (track, channel: number | undefined) => {
      track.channel = channel
    },
  )
  const removeEvents = useTrackCallback(
    trackId,
    (track, ids: readonly number[]) => track.removeEvents(ids),
  )
  const { sendEvent } = usePlayer()
  const isPlaying = usePlayerCallback((player) => player.isPlaying)
  const getPosition = usePlayerCallback((player) => player.position)
  const setTrackInstrumentAction = useSetTrackInstrument(
    trackId,
    targetEvent?.id,
  )
  const insertTrackInstrumentAction = useInsertTrackInstrument(trackId)
  const getOtherTrackChannels = useSongCallback((song, trackId: TrackId) =>
    song.tracks.filter((t) => t.id !== trackId).map((t) => t.channel),
  )
  const { previewNoteOn } = usePreviewNote()

  // Only the program number is a draft until OK.
  // Rhythm track changes are applied to the track immediately.
  const [programNumber, setProgramNumber] = useState(
    targetEvent?.value ?? currentProgramNumber,
  )

  const selectedCategoryIndex = isRhythmTrack
    ? 0
    : getCategoryIndex(programNumber)

  const categoryFirstProgramEvents = isRhythmTrack ? [0] : range(0, 127, 8)

  const categoryInstruments = isRhythmTrack
    ? [0, 8, 16, 24, 25, 32, 40, 48, 56]
    : range(selectedCategoryIndex * 8, selectedCategoryIndex * 8 + 8)

  const selectInstrument = (programNumber: number) => {
    setProgramNumber(programNumber)
    if (channel === undefined) {
      return
    }
    sendEvent(programChangeMidiEvent(0, channel, programNumber))
    if (!isPlaying()) {
      previewNoteOn(isRhythmTrack ? 38 : 64, 500)
    }
  }

  const changeRhythmTrack = (newRhythmTrack: boolean) => {
    if (newRhythmTrack === isRhythmTrack) {
      return
    }
    if (newRhythmTrack) {
      setChannel(9)
    } else {
      // 適当なチャンネルに変える
      const channels = range(16)
      const usedChannels = getOtherTrackChannels(trackId)
      const availableChannel =
        Math.min(
          ...difference(channels, usedChannels).filter(isNotUndefined),
        ) || 0
      setChannel(availableChannel)
    }
    setProgramNumber(0)
    setTrackInstrumentAction(0)
  }

  const applyInstrument = () => {
    setTrackInstrumentAction(programNumber)
  }

  const insertInstrumentAtCurrentPosition = () => {
    insertTrackInstrumentAction(programNumber, getPosition())
  }

  const deleteTargetEvent = () => {
    if (targetEvent !== undefined) {
      removeEvents([targetEvent.id])
    }
  }

  return {
    programNumber,
    isRhythmTrack,
    selectedCategoryIndex,
    categoryFirstProgramEvents,
    categoryInstruments,
    selectInstrument,
    changeRhythmTrack,
    applyInstrument,
    insertInstrumentAtCurrentPosition,
    deleteTargetEvent,
  }
}
