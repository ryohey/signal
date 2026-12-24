import {
  noteOffMidiEvent,
  noteOnMidiEvent,
  type TrackId,
} from "@signal-app/core"
import { usePianoRoll } from "../features/piano-roll/hooks/usePianoRoll"
import { player, synthGroup } from "../services/services"
import { useTrackSelector } from "./useTrackSelector"

const playingNoteRef = {
  current: null as {
    noteNumber: number
    channel: number
    timeout?: NodeJS.Timeout
  } | null,
}

const startNote = (
  {
    channel,
    noteNumber,
    velocity,
  }: {
    noteNumber: number
    velocity: number
    channel: number
  },
  delayTime = 0,
) => {
  synthGroup.activate()
  player.sendEvent(noteOnMidiEvent(0, channel, noteNumber, velocity), delayTime)
}

const stopNote = (
  {
    channel,
    noteNumber,
  }: {
    noteNumber: number
    channel: number
  },
  delayTime = 0,
) => {
  player.sendEvent(noteOffMidiEvent(0, channel, noteNumber, 0), delayTime)
}

// Plays on the channel of the track unless another channel is given
export function usePreviewNote(trackId: TrackId, channelOverride?: number) {
  const { addPreviewingNoteNumbers, removePreviewingNoteNumbers } =
    usePianoRoll()
  const trackChannel = useTrackSelector(trackId, (track) => track.channel)
  const channel = channelOverride ?? trackChannel

  const previewNoteOff = () => {
    if (playingNoteRef.current === null) {
      return
    }

    const { noteNumber, channel, timeout } = playingNoteRef.current

    // stop any scheduled timeout
    if (timeout !== undefined) {
      clearTimeout(timeout)
    }

    stopNote({ noteNumber, channel })
    removePreviewingNoteNumbers(noteNumber)
    playingNoteRef.current = null
  }

  const previewNoteOn = (noteNumber: number = 64, duration?: number) => {
    if (channel === undefined) {
      return
    }

    // stop current note immediately if playing
    previewNoteOff()

    // start the new note
    startNote({ noteNumber, velocity: 100, channel })
    addPreviewingNoteNumbers(noteNumber)

    // schedule stop if duration is specified
    if (duration !== undefined) {
      const timeout = setTimeout(() => {
        previewNoteOff()
      }, duration)
      playingNoteRef.current = {
        noteNumber,
        channel,
        timeout,
      }
    } else {
      playingNoteRef.current = { noteNumber, channel }
    }
  }

  return { previewNoteOn, previewNoteOff }
}
