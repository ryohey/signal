import { useState } from "react"
import { usePreviewNote } from "../../../hooks/usePreviewNote"
import { useStores } from "../../../hooks/useStores"
import { useTrackProgramNumber } from "../../../hooks/useTrackProgramNumber"
import { useIsRhythmTrack } from "./useIsRhythmTrack"
import { useKeyScroll } from "./useKeyScroll"
import { usePianoRoll } from "./usePianoRoll"
import { useMidiInputNoteNumbers } from "./usePreviewNoteNumbers"

export function usePianoKeys() {
  const { keySignature, previewingNoteNumbers, selectedTrackId } =
    usePianoRoll()
  const {
    transform: { numberOfKeys, pixelsPerKey: keyHeight },
  } = useKeyScroll()
  const [touchingKeys, setTouchingKeys] = useState<Set<number>>(new Set())
  const { previewNoteOn, previewNoteOff } = usePreviewNote()
  const midiInputKeys = useMidiInputNoteNumbers()
  const { synth } = useStores()
  const isRhythmTrack = useIsRhythmTrack()
  const programNumber = useTrackProgramNumber(selectedTrackId)
  const selectedKeys = new Set([
    ...touchingKeys,
    ...previewingNoteNumbers,
  ]).union(midiInputKeys)

  const onMouseDownKey = (noteNumber: number) => {
    previewNoteOn(noteNumber)
    setTouchingKeys(new Set([noteNumber]))
  }

  const onMouseMoveKey = (noteNumber: number) => {
    previewNoteOff()
    previewNoteOn(noteNumber)
    setTouchingKeys(new Set([noteNumber]))
  }

  const onMouseUpKey = () => {
    previewNoteOff()
    setTouchingKeys(new Set())
  }

  const keyNames = getDrumKeyNames(
    synth.loadedSoundFont,
    isRhythmTrack,
    programNumber,
  )

  return {
    selectedKeys,
    onMouseDownKey,
    onMouseMoveKey,
    onMouseUpKey,
    keySignature,
    numberOfKeys,
    keyHeight,
    keyNames,
  }
}

type LoadedSoundFont = ReturnType<typeof useStores>["synth"]["loadedSoundFont"]

function getDrumKeyNames(
  soundFont: LoadedSoundFont,
  isRhythmTrack: boolean,
  programNumber: number,
): Map<number, string> | null {
  if (!isRhythmTrack || !soundFont) {
    return null
  }

  const presets = soundFont.getDrumKitPresets().get(programNumber)
  if (!presets) {
    return null
  }

  return mapmap(presets.samples, (samples) => {
    return samples[0]?.name
  })
}

function mapmap<K, V, R>(
  map: Map<K, V>,
  fn: (value: V, key: K) => R,
): Map<K, R> {
  const result = new Map<K, R>()
  for (const [key, value] of map.entries()) {
    const newValue = fn(value, key)
    if (newValue !== undefined) {
      result.set(key, newValue)
    }
  }
  return result
}
