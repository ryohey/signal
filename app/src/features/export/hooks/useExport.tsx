import type { Song } from "@signal-app/core"
import { renderAudio } from "@signal-app/player"
import { useDialog } from "dialog-hooks"
import { atom, useStore } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { downloadBlob } from "../../../helpers/Downloader"
import { useSongCallback } from "../../../hooks/useSongCallback"
import { useSongSelector } from "../../../hooks/useSongSelector"
import { useLocalization } from "../../../localize/useLocalization"
import {
  chosenSampleRate,
  sf1InstrumentLoader,
  synth,
} from "../../../services/services"
import { encodeMp3, encodeWAV } from "../lib/encodeAudio"

// private: read by the running export to stop rendering
const isCanceledAtom = atom(false)

const exportSlice = atomSlice({
  state: {
    openExportProgressDialog: atom(false),
    progress: atom(0),
  },
  actions: {
    cancelExport: atom(null, (_get, set) => {
      set(isCanceledAtom, true)
    }),
  },
})

export const useExport = () => useAtomSlice(exportSlice)

const waitForAnimationFrame = () =>
  new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()))

export const useExportSong = () => {
  const updateEndOfSong = useSongCallback((song) => song.updateEndOfSong())
  const canExportSong = useSongCallback((song) => canExport(song))
  const getAllEvents = useSongCallback((song) => song.allEvents)
  const timebase = useSongSelector((song) => song.timebase)
  const localized = useLocalization()
  const dialog = useDialog()
  const { setOpenExportProgressDialog: setOpenDialog, setProgress } =
    useExport()
  const store = useStore()

  return async (format: "WAV" | "MP3") => {
    updateEndOfSong()

    if (!canExportSong()) {
      await dialog.show({
        title: localized["export"],
        message: localized["export-error-too-short"],
        actions: [{ title: "OK", key: "ok" }],
      })
      return
    }

    const soundFontData = synth.loadedSoundFont?.data
    if (soundFontData === undefined) {
      return
    }

    const sampleRate = chosenSampleRate === null ? 44100 : synth.sampleRate

    store.set(isCanceledAtom, false)
    setOpenDialog(true)
    setProgress(0)

    try {
      await sf1InstrumentLoader.whenLoaded()
      const audioBuffer = await renderAudio(
        soundFontData,
        getAllEvents(),
        timebase,
        sampleRate,
        {
          cancel: () => store.get(isCanceledAtom),
          waitForEventLoop: waitForAnimationFrame,
          onProgress: (numFrames, totalFrames) =>
            setProgress(numFrames / totalFrames),
          // The live values, a slider drag only saves when released.
          // MP3 encoding normalizes to the peak, so master
          // volume only changes the level of WAV exports.
          systemParameters: synth.systemParameters,
          instruments: synth.instruments,
        },
      )

      setProgress(1)

      const encoder = getEncoder(format)
      const audioData = await encoder.encode(audioBuffer)

      const blob = new Blob([audioData as BlobPart], { type: encoder.mimeType })
      setOpenDialog(false)
      downloadBlob(blob, "song." + encoder.ext)
    } catch (e) {
      console.warn(e)
    }
  }
}

const canExport = (song: Song) => song.allEvents.some((e) => e.tick >= 120)

const getEncoder = (format: "WAV" | "MP3") => {
  switch (format) {
    case "WAV":
      return {
        encode: encodeWAV,
        ext: "wav",
        mimeType: "audio/wav",
      }
    case "MP3":
      return {
        encode: encodeMp3,
        ext: "mp3",
        mimeType: "audio/mp3",
      }
  }
}
