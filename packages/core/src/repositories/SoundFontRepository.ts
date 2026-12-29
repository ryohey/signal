import { IndexedDBStorage } from "../data/IndexedDBStorage"
import { getFactorySoundFontUrls } from "../entities/soundFont/factorySoundFont"
import type {
  Metadata,
  SoundFontFile,
  SoundFontItem,
} from "../entities/soundFont/SoundFont"
import { isRunningInElectron } from "../helpers/platform"

const DEFAULT_SOUND_FONT_ID = -999 // Use negative number to avoid conflict with user saved soundfonts

// Resolved on first use rather than at module load, so importing core does
// not touch `navigator`.
const getDefaultSoundFont = (): SoundFontItem & Metadata & { id: number } =>
  isRunningInElectron()
    ? {
        id: DEFAULT_SOUND_FONT_ID,
        type: "file",
        path: "./assets/soundfonts/A320U.sf2",
        name: "A320U.sf2 (Signal Factory Sound)",
      }
    : {
        id: DEFAULT_SOUND_FONT_ID,
        type: "remote",
        name: "A320U.sf2 (Signal Factory Sound)",
        urls: getFactorySoundFontUrls("A320U.sf2"),
      }

export const defaultSoundFontId = DEFAULT_SOUND_FONT_ID

export class SoundFontRepository {
  private readonly storage = new IndexedDBStorage<SoundFontItem, Metadata>(
    "soundfonts",
    1,
  )

  async init() {
    await this.storage.init()
  }

  async list(): Promise<readonly SoundFontFile[]> {
    const list = await this.storage.list()
    const savedFiles = Object.keys(list).map((id) => ({
      ...list[Number(id)],
      id: Number(id),
    }))
    return [getDefaultSoundFont(), ...savedFiles]
  }

  async getItem(id: number): Promise<SoundFontItem | null> {
    if (id === DEFAULT_SOUND_FONT_ID) {
      return getDefaultSoundFont()
    }
    return await this.storage.load(id)
  }

  async save(item: SoundFontItem, metadata: Metadata): Promise<void> {
    await this.storage.save(item, metadata)
  }

  async saveMany(
    items: { data: SoundFontItem; metadata: Metadata }[],
  ): Promise<void> {
    await this.storage.saveMany(items)
  }

  async remove(id: number): Promise<void> {
    await this.storage.delete(id)
  }

  async removeScanned(scanPaths: readonly string[]): Promise<void> {
    const list = await this.storage.list()
    const ids = Object.entries(list)
      .filter(
        ([, f]) => f.scanPath !== undefined && scanPaths.includes(f.scanPath),
      )
      .map(([id]) => Number(id))
    await this.storage.deleteMany(ids)
  }
}
