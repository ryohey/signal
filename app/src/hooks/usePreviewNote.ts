import { noteOffMidiEvent, noteOnMidiEvent } from "@signal-app/core"
import { usePianoRoll } from "../features/piano-roll/hooks/usePianoRoll"
import { usePlayer } from "./usePlayer"
import { useStores } from "./useStores"
import { useTrackSelector } from "./useTrackSelector"

const playingNoteRef = {
  current: null as {
    noteNumber: number
    timeout?: NodeJS.Timeout
  } | null,
}

const useStartNote = () => {
  const { synthGroup } = useStores()
  const { sendEvent } = usePlayer()

  return (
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
    sendEvent(noteOnMidiEvent(0, channel, noteNumber, velocity), delayTime)
  }
}

const useStopNote = () => {
  const { sendEvent } = usePlayer()

  return (
    {
      channel,
      noteNumber,
    }: {
      noteNumber: number
      channel: number
    },
    delayTime = 0,
  ) => {
    sendEvent(noteOffMidiEvent(0, channel, noteNumber, 0), delayTime)
  }
}

export function usePreviewNote() {
  const startNote = useStartNote()
  const stopNote = useStopNote()
  const {
    selectedTrackId,
    addPreviewingNoteNumbers,
    removePreviewingNoteNumbers,
  } = usePianoRoll()
  const channel = useTrackSelector(selectedTrackId, (track) => track.channel)

  const previewNoteOff = () => {
    if (channel === undefined || playingNoteRef.current === null) {
      return
    }

    const { noteNumber, timeout } = playingNoteRef.current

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
        timeout,
      }
    } else {
      playingNoteRef.current = { noteNumber }
    }
  }

  return { previewNoteOn, previewNoteOff }
}
