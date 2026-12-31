import { useDialog } from "dialog-hooks"
import { atom, type PrimitiveAtom, useAtomValue, useSetAtom } from "jotai"
import { downloadBlob } from "../../../helpers/Downloader"
import { useSongCallback } from "../../../hooks/useSongCallback"
import { useLocalization } from "../../../localize/useLocalization"
import { chosenSampleRate, synth } from "../../../services/services"
import { type AudioExportInput, startAudioExport } from "../lib/audioExportJob"

type ActiveExport = {
  cancel: () => void
  progress: PrimitiveAtom<number>
}

const activeExportAtom = atom<ActiveExport | null>(null)
const progressAtom = atom((get) => {
  const job = get(activeExportAtom)
  return job && get(job.progress)
})

const cancelExportAtom = atom(null, (get, set) => {
  get(activeExportAtom)?.cancel()
  set(activeExportAtom, null)
})

const startExportAtom = atom(
  null,
  async (get, set, input: AudioExportInput) => {
    get(activeExportAtom)?.cancel()
    // Late progress updates only reach the old job's atom.
    const progress = atom(0)
    const job = startAudioExport(input, (fraction) => set(progress, fraction))
    const active = { cancel: job.cancel, progress }
    set(activeExportAtom, active)

    const outcome = await job.result.then(
      (file) => ({ file }),
      (error: unknown) => ({ error }),
    )
    if (get(activeExportAtom) !== active) {
      return
    }
    set(activeExportAtom, null)
    if ("error" in outcome) {
      throw outcome.error
    }
    downloadBlob(outcome.file, outcome.file.name)
  },
)

export const useExport = () => {
  const progress = useAtomValue(progressAtom)
  return {
    openExportProgressDialog: progress !== null,
    progress: progress ?? 0,
    cancelExport: useSetAtom(cancelExportAtom),
  }
}

export const useExportSong = () => {
  const getSongData = useSongCallback((song) => {
    song.updateEndOfSong()
    return { events: song.allEvents, timebase: song.timebase }
  })
  const localized = useLocalization()
  const dialog = useDialog()
  const start = useSetAtom(startExportAtom)

  return async (format: AudioExportInput["format"]) => {
    const { events, timebase } = getSongData()
    if (!events.some((event) => event.tick >= 120)) {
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

    return start({
      format,
      events,
      timebase,
      soundFontData,
      sampleRate: chosenSampleRate === null ? 44100 : synth.sampleRate,
      // Use live slider values. MP3 normalizes to peak, so master volume only affects WAV.
      systemParameters: synth.systemParameters,
    }).catch(async (error) => {
      console.warn(error)
      await dialog.show({
        title: localized["export"],
        message: localized["export-error-failed"],
        actions: [{ title: "OK", key: "ok" }],
      })
    })
  }
}
