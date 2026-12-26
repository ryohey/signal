import {
  type Patch,
  patchMidiEvents,
  type TrackEventOf,
  type TrackId,
} from "@signal-app/core"
import type { PatchTree } from "@signal-app/player"
import type { InstrumentReference } from "@signal-app/sf1"
import { difference, range, sortBy, uniq } from "lodash-es"
import type { ProgramChangeEvent } from "midifile-ts"
import { useEffect, useEffectEvent, useRef, useState } from "react"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import { usePreviewNote } from "../../../hooks/usePreviewNote"
import { useSongCallback } from "../../../hooks/useSongCallback"
import { useTrackCallback } from "../../../hooks/useTrackCallback"
import { useTrackSelector } from "../../../hooks/useTrackSelector"
import { drumKitProgramNumbers, getCategoryIndex } from "../../../midi/GM"
import { useLoadedSoundFont } from "../../soundfont/hooks/useSoundFont"
import { useInsertTrackInstrument } from "./useInsertTrackInstrument"
import { useSetTrackInstrument } from "./useSetTrackInstrument"

const defaultPatch: Patch = { programNumber: 0, bankMSB: 0, bankLSB: 0 }

// Channel 10 of General MIDI
const rhythmChannel = 9

const gmProgramNumbers = range(0, 128)

// Adds the standard instruments, which can be picked even when the SoundFont
// lacks them, since the song may play on another SoundFont or MIDI device
const withBank0 = (
  patches: PatchTree | undefined,
  programNumbers: readonly number[],
): PatchTree => {
  const result = new Map(patches)
  for (const p of programNumbers) {
    const banks = patches?.get(p)
    if (!banks?.has(0)) {
      result.set(p, new Map([[0, [0]], ...(banks ?? [])]))
    }
  }
  return result
}

const getBankMSBs = (patches: PatchTree, programNumber: number) => [
  ...(patches.get(programNumber)?.keys() ?? []),
]

const getBankLSBs = (
  patches: PatchTree,
  programNumber: number,
  bankMSB: number,
) => patches.get(programNumber)?.get(bankMSB) ?? []

// Bank 0 is the usual default, otherwise the first bank that exists
const pickBank = (banks: readonly number[]) =>
  banks.includes(0) ? 0 : (banks[0] ?? 0)

// Mount only while the browser is open: the draft patch is
// initialized from the track (or the target event) on mount.
export function useInstrumentBrowser(
  trackId: TrackId,
  targetEvent?: TrackEventOf<ProgramChangeEvent>,
) {
  const trackChannel = useTrackSelector(trackId, (track) => track.channel)
  const { pushHistory } = useHistory()
  const removeProgramChange = useTrackCallback(
    trackId,
    (track, eventId: number) => track.removeProgramChange(eventId),
  )
  const getPatch = useTrackCallback(trackId, (track, tick: number) =>
    track.getPatch(tick),
  )
  const { sendEvent, getIsPlaying, getPosition } = usePlayer()
  const setTrackInstrumentAction = useSetTrackInstrument(
    trackId,
    targetEvent?.id,
  )
  const insertTrackInstrumentAction = useInsertTrackInstrument(trackId)
  const getOtherTrackChannels = useSongCallback((song, trackId: TrackId) =>
    song.tracks.filter((t) => t.id !== trackId).map((t) => t.channel),
  )
  // What plays on the channel at `tick`, from this track if it is there
  const getChannelPatch = useSongCallback(
    (song, trackId: TrackId, channel: number, tick: number) => {
      const tracks = song.tracks.filter((t) => t.channel === channel)
      const track = tracks.find((t) => t.id === trackId) ?? tracks[0]
      return track?.getPatch(tick) ?? defaultPatch
    },
  )
  const soundFont = useLoadedSoundFont()

  // The patch and the channel are a draft until OK.
  // Another program change can share the target's tick, so the program comes
  // from the target itself.
  const [initialPatch] = useState(() => {
    const patch = getPatch(targetEvent?.tick ?? getPosition()) ?? defaultPatch
    return {
      ...patch,
      programNumber: targetEvent?.value ?? patch.programNumber,
    }
  })
  const [patch, setPatch] = useState(initialPatch)
  const [channel, setChannel] = useState(trackChannel)
  const isRhythmTrack = channel === rhythmChannel
  const initialIsRhythmTrack = trackChannel === rhythmChannel
  const { previewNoteOn } = usePreviewNote(trackId, channel)

  const patches = isRhythmTrack
    ? withBank0(soundFont?.drumPatches, drumKitProgramNumbers)
    : withBank0(soundFont?.melodicPatches, gmProgramNumbers)

  // The program the browser opened with is listed even when the SoundFont
  // lacks it, so the list never opens empty with nothing selected
  const programNumbers = sortBy(
    uniq([
      ...patches.keys(),
      ...(isRhythmTrack === initialIsRhythmTrack
        ? [initialPatch.programNumber]
        : []),
    ]),
  )

  // Drum kits have no General MIDI categories, so they share one
  const categoryIndices = isRhythmTrack
    ? [0]
    : uniq(programNumbers.map(getCategoryIndex))

  const selectedCategoryIndex = isRhythmTrack
    ? 0
    : getCategoryIndex(patch.programNumber)

  const categoryInstruments = isRhythmTrack
    ? programNumbers
    : programNumbers.filter(
        (p) => getCategoryIndex(p) === selectedCategoryIndex,
      )

  // Like the program, the bank the browser opened with is listed even when the
  // SoundFont lacks it, so the bank lists never open with nothing selected
  const isInitialProgram =
    isRhythmTrack === initialIsRhythmTrack &&
    patch.programNumber === initialPatch.programNumber
  const bankMSBs = sortBy(
    uniq([
      ...getBankMSBs(patches, patch.programNumber),
      ...(isInitialProgram ? [initialPatch.bankMSB] : []),
    ]),
  )
  const bankLSBs = sortBy(
    uniq([
      ...getBankLSBs(patches, patch.programNumber, patch.bankMSB),
      ...(isInitialProgram && patch.bankMSB === initialPatch.bankMSB
        ? [initialPatch.bankLSB]
        : []),
    ]),
  )

  const hasPreviewed = useRef(false)

  const selectPatch = (newPatch: Patch) => {
    setPatch(newPatch)
    if (channel === undefined) {
      return
    }
    hasPreviewed.current = true
    patchMidiEvents(0, channel, newPatch).forEach((e) => sendEvent(e))
    if (!getIsPlaying()) {
      previewNoteOn(isRhythmTrack ? 38 : 64, 500)
    }
  }

  // The patch that picking a program, or a bank MSB of it, selects. The lists
  // label their entries with it too, so a label names what a click plays.
  const choosePatch = (
    programNumber: number,
    bankMSB = pickBank(getBankMSBs(patches, programNumber)),
  ) => ({
    programNumber,
    bankMSB,
    bankLSB: pickBank(getBankLSBs(patches, programNumber, bankMSB)),
  })

  // Clicking the selected bank MSB again plays it again and keeps the bank LSB
  const selectBankMSB = (bankMSB: number) =>
    selectPatch(
      bankMSB === patch.bankMSB
        ? { ...patch, sf1: undefined }
        : choosePatch(patch.programNumber, bankMSB),
    )

  const selectBankLSB = (bankLSB: number) =>
    selectPatch({ ...patch, bankLSB, sf1: undefined })

  const selectInstrument = (programNumber: number) =>
    selectPatch(choosePatch(programNumber))

  // It has a preview of its own, since the synth of the song only gets it with OK
  const selectSF1Instrument = (
    sf1: InstrumentReference,
    programNumber: number | undefined,
  ) =>
    setPatch({
      programNumber: programNumber ?? patch.programNumber,
      bankMSB: 0,
      bankLSB: 0,
      sf1,
    })

  // Choose the first instrument of the category
  const selectCategory = (categoryIndex: number) => {
    // Drum kits share one category whatever their program numbers are
    const programNumber = isRhythmTrack
      ? programNumbers[0]
      : programNumbers.find((p) => getCategoryIndex(p) === categoryIndex)
    if (programNumber !== undefined) {
      selectInstrument(programNumber)
    }
  }

  // A previewed bank would stay latched on the channel, since songs without
  // bank select never send one, so on close the patch that belongs to the
  // channel at the playhead goes back to the synth. Before the first program
  // change that is the default patch, which is what the channel plays after a
  // reset.
  const restoreChannelPatch = () => {
    if (hasPreviewed.current && channel !== undefined) {
      const channelPatch = getChannelPatch(trackId, channel, getPosition())
      patchMidiEvents(0, channel, channelPatch).forEach((e) => sendEvent(e))
    }
  }
  const onClose = useEffectEvent(restoreChannelPatch)
  useEffect(() => () => onClose(), [])

  const changeRhythmTrack = (newRhythmTrack: boolean) => {
    if (newRhythmTrack === isRhythmTrack) {
      return
    }
    // The previews went to the channel the draft leaves, so it gets its own
    // patch back now
    restoreChannelPatch()
    hasPreviewed.current = false
    if (newRhythmTrack === initialIsRhythmTrack) {
      setChannel(trackChannel)
      setPatch(initialPatch)
      return
    }
    if (newRhythmTrack) {
      setChannel(rhythmChannel)
    } else {
      // The lowest channel no other track uses
      const usedChannels = getOtherTrackChannels(trackId)
      setChannel(
        difference(range(16), [...usedChannels, rhythmChannel])[0] ?? 0,
      )
    }
    setPatch(defaultPatch)
  }

  const applyInstrument = () => {
    setTrackInstrumentAction(patch, channel)
  }

  const insertInstrumentAtCurrentPosition = () => {
    insertTrackInstrumentAction(patch, getPosition(), channel)
  }

  const deleteTargetEvent = () => {
    if (targetEvent !== undefined) {
      pushHistory()
      removeProgramChange(targetEvent.id)
    }
  }

  return {
    patch,
    isRhythmTrack,
    selectedCategoryIndex,
    categoryIndices,
    categoryInstruments,
    bankMSBs,
    // Most SoundFonts do not use the bank LSB, so its list only shows up when
    // there is more than one to choose from
    bankLSBs: bankLSBs.length > 1 ? bankLSBs : [],
    choosePatch,
    selectCategory,
    selectInstrument,
    selectBankMSB,
    selectBankLSB,
    selectSF1Instrument,
    changeRhythmTrack,
    applyInstrument,
    insertInstrumentAtCurrentPosition,
    deleteTargetEvent,
  }
}
