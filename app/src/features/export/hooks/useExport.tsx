import type { Song } from "@signal-app/core"
import { renderAudio } from "@signal-app/player"
import { useDialog } from "dialog-hooks"
import { atom, useStore } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { downloadBlob } from "../../../helpers/Downloader"
import { useSongCallback } from "../../../hooks/useSongCallback"
import { useSongSelector } from "../../../hooks/useSongSelector"
import { useLocalization } from "../../../localize/useLocalization"
import { chosenSampleRate, synth } from "../../../services/services"
import { encodeMp3, encodeWAV } from "../lib/encodeAudio"

const activeExportAtom = atom<symbol | null>(null)

const exportSlice = atomSlice({
  state: {
    openExportProgressDialog: atom(false),
    progress: atom(0),
  },
  actions: {
    cancelExport: atom(null, (_get, set) => {
      set(activeExportAtom, null)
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

    const job = Symbol()
    store.set(activeExportAtom, job)
    const canceled = () => store.get(activeExportAtom) !== job
    setOpenDialog(true)
    setProgress(0)

    try {
      const audioBuffer = await renderAudio(
        soundFontData,
        getAllEvents(),
        timebase,
        sampleRate,
        {
          cancel: canceled,
          waitForEventLoop: waitForAnimationFrame,
          onProgress: (numFrames, totalFrames) => {
            if (!canceled()) {
              setProgress(numFrames / totalFrames)
            }
          },
          // The live values, a slider drag only saves when released.
          // MP3 encoding normalizes to the peak, so master
          // volume only changes the level of WAV exports.
          systemParameters: synth.systemParameters,
        },
      )

      if (canceled()) {
        return
      }
      setProgress(1)

      const encoder = getEncoder(format)
      const audioData = await encoder.encode(audioBuffer)

      if (canceled()) {
        return
      }
      const blob = new Blob([audioData as BlobPart], { type: encoder.mimeType })
      downloadBlob(blob, "song." + encoder.ext)
    } catch (e) {
      if (!canceled()) {
        console.warn(e)
      }
    }
    if (!canceled()) {
      store.set(activeExportAtom, null)
      setOpenDialog(false)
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
