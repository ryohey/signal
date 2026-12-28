import {
  defaultSoundFontId,
  isRunningInElectron,
  type Metadata,
  type SoundFontFile,
  type SoundFontItem,
} from "@signal-app/core"
import { SoundFont } from "@signal-app/player"
import { atom, type Getter } from "jotai"
import { atomWithStorage } from "jotai/utils"
import { focusAtom } from "jotai-optics"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { useSyncExternalStore } from "react"
import { basename } from "../../../helpers/path"
import { soundFontRepository } from "../../../services/repositories"
import { synth } from "../../../services/services"

export const useSoundFont = () => useAtomSlice(soundFontSlice)

/**
 * The SoundFont the synth plays with, or null until the first one is loaded.
 */
export function useLoadedSoundFont() {
  return useSyncExternalStore(
    synth.onLoadedSoundFontChanged.subscribe,
    () => synth.loadedSoundFont,
  )
}

async function loadSoundFont(soundfont: SoundFontItem) {
  switch (soundfont.type) {
    case "local":
      return SoundFont.load(soundfont.data)
    case "remote":
      return await SoundFont.loadFromURLs(soundfont.urls)
    case "file": {
      const data = await window.electronAPI.readFile(soundfont.path)
      return await SoundFont.load(data)
    }
  }
}

async function scanSoundFonts(
  scanPaths: readonly string[],
): Promise<{ data: SoundFontItem; metadata: Metadata }[]> {
  if (!isRunningInElectron()) {
    return []
  }

  const items: { data: SoundFontItem; metadata: Metadata }[] = []

  for (const scanPath of scanPaths) {
    const files = await window.electronAPI.searchSoundFonts(scanPath)

    const newItems = files.map((file) => ({
      data: <SoundFontItem>{ type: "file", path: file },
      metadata: <Metadata>{ name: basename(file), scanPath },
    }))

    items.push(...newItems)
  }

  return items
}

// private atoms, written only by the actions below
const isLoadingAtom = atom(false)
const filesAtom = atom<readonly SoundFontFile[]>([])
const storageAtom = atomWithStorage<{
  selectedSoundFontId: number | null
  scanPaths: readonly string[]
}>(
  "soundFontStore",
  {
    selectedSoundFontId: defaultSoundFontId,
    scanPaths: [],
  },
  undefined,
  {
    getOnInit: true,
  },
)
const selectedSoundFontIdAtom = focusAtom(storageAtom, (optic) =>
  optic.prop("selectedSoundFontId"),
)
const scanPathsAtom = focusAtom(storageAtom, (optic) => optic.prop("scanPaths"))

// Undefined when the selected SoundFont is no longer in the list
const findSelectedFile = (get: Getter) =>
  get(filesAtom).find((f) => f.id === get(selectedSoundFontIdAtom))

// actions
const loadSoundFontAtom = atom(null, async (_get, set, id: number) => {
  try {
    set(isLoadingAtom, true)
    const soundFontItem = await soundFontRepository.getItem(id)
    if (soundFontItem === null) {
      throw new Error("SoundFont not found")
    }
    const soundFont = await loadSoundFont(soundFontItem)
    await synth.loadSoundFont(soundFont)
    set(selectedSoundFontIdAtom, id)
  } catch (e) {
    console.error(e)
    alert(`Failed to load SoundFont: ${(e as Error).message}`)
  } finally {
    set(isLoadingAtom, false)
  }
})

const updateFileListAtom = atom(null, async (_get, set) => {
  const files = await soundFontRepository.list()
  set(filesAtom, files)
})

const scanSoundFontsAtom = atom(null, async (get, set) => {
  if (!isRunningInElectron()) {
    return
  }
  const scanPaths = get(scanPathsAtom)
  const selectedFile = findSelectedFile(get)
  await soundFontRepository.removeScanned(scanPaths)
  const items = await scanSoundFonts(scanPaths)
  await soundFontRepository.saveMany(items)
  await set(updateFileListAtom)

  if (findSelectedFile(get) !== undefined) {
    return
  }
  // A scan gives every file a new id
  const rescannedFile = get(filesAtom).find(
    (f) =>
      f.name === selectedFile?.name && f.scanPath === selectedFile?.scanPath,
  )
  if (rescannedFile !== undefined) {
    set(selectedSoundFontIdAtom, rescannedFile.id)
  } else {
    await set(loadSoundFontAtom, defaultSoundFontId)
  }
})

const initSoundFontAtom = atom(null, async (get, set) => {
  await soundFontRepository.init()
  await set(updateFileListAtom)
  await set(loadSoundFontAtom, findSelectedFile(get)?.id ?? defaultSoundFontId)
})

const addSoundFontAtom = atom(
  null,
  async (_get, set, item: SoundFontItem, metadata: Metadata) => {
    await soundFontRepository.save(item, metadata)
    await set(updateFileListAtom)
  },
)

const removeSoundFontAtom = atom(null, async (get, set, id: number) => {
  await soundFontRepository.remove(id)
  await set(updateFileListAtom)
  if (get(selectedSoundFontIdAtom) === id) {
    await set(loadSoundFontAtom, defaultSoundFontId)
  }
})

const removeScanPathAtom = atom(null, async (get, set, path: string) => {
  const scanPaths = get(scanPathsAtom)
  await soundFontRepository.removeScanned(scanPaths)
  set(
    scanPathsAtom,
    scanPaths.filter((p) => p !== path),
  )
  await set(scanSoundFontsAtom)
})

const addScanPathAtom = atom(null, async (get, set, path: string) => {
  const scanPaths = get(scanPathsAtom)
  if (scanPaths.includes(path)) {
    return
  }
  set(scanPathsAtom, [...scanPaths, path])
  await set(scanSoundFontsAtom)
})

const soundFontSlice = atomSlice({
  state: {
    files: atom((get) => get(filesAtom)),
    selectedSoundFontId: atom((get) => get(selectedSoundFontIdAtom)),
    scanPaths: atom((get) => get(scanPathsAtom)),
    isLoading: atom((get) => get(isLoadingAtom)),
  },
  actions: {
    initSoundFont: initSoundFontAtom,
    load: loadSoundFontAtom,
    addSoundFont: addSoundFontAtom,
    removeSoundFont: removeSoundFontAtom,
    scanSoundFonts: scanSoundFontsAtom,
    removeScanPath: removeScanPathAtom,
    addScanPath: addScanPathAtom,
  },
})
