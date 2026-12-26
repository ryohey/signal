import {
  mkdir,
  readdir,
  readFile,
  rename,
  rm,
  rmdir,
  stat,
  writeFile,
} from "fs/promises"
import path from "path"

export interface CachedInstrument {
  sha256: string
  name: string
  // Name of the SoundFont it is from
  font: string
  size: number
  // In milliseconds since 1970
  downloadedAt: number
}

export type InstrumentInfo = Pick<CachedInstrument, "sha256" | "name" | "font">

const MAX_NAME_LENGTH = 40
const isSha256 = (text: string) => /^[0-9a-f]{64}$/.test(text)
const fileNamePattern = /^(.+) \[([0-9a-f]{64})\]\.sf[23]$/

// The names come from songs of other people, so nothing of them may leave the
// folder, or be a name that Windows does not allow
const toSafeName = (name: string) => {
  const safe = Array.from(name.replace(/[<>:"/\\|?*\p{Cc}\p{Cf}\p{Cs}]/gu, "_"))
    .slice(0, MAX_NAME_LENGTH)
    .join("")
    .replace(/^[\s.]+|[\s.]+$/g, "")
  return /^(con|prn|aux|nul|com\d|lpt\d)?(\..*)?$/i.test(safe)
    ? `_${safe}`
    : safe
}

// The major version of the format is at the start of the file
const getExtension = (data: Uint8Array) => (data[28] >= 3 ? "sf3" : "sf2")

/**
 * Downloaded instruments as SoundFont files that other apps can open too:
 * `<SoundFont>/<instrument> [<sha256>].sf3`. The names of the files are the
 * only record, so files can also be deleted by hand.
 */
export class InstrumentCacheFolder {
  constructor(readonly directory: string) {}

  async list(): Promise<CachedInstrument[]> {
    const files = await this.findFiles()
    const items = await Promise.all(
      files.map(async ({ filePath, ...info }) => {
        try {
          const { size, mtimeMs } = await stat(filePath)
          return [{ ...info, size, downloadedAt: mtimeMs }]
        } catch {
          // Deleted in the meantime
          return []
        }
      }),
    )
    return items.flat()
  }

  async read(sha256: string): Promise<ArrayBuffer | null> {
    const filePath = await this.findPath(sha256)
    if (filePath === undefined) {
      return null
    }
    return new Uint8Array(await readFile(filePath)).buffer
  }

  async save({ sha256, name, font }: InstrumentInfo, data: ArrayBuffer) {
    if (!isSha256(sha256)) {
      throw new Error("Not a SHA-256 hash")
    }
    const bytes = new Uint8Array(data)
    const folder = path.join(this.directory, toSafeName(font))
    const filePath = path.join(
      folder,
      `${toSafeName(name)} [${sha256}].${getExtension(bytes)}`,
    )
    await mkdir(folder, { recursive: true })
    // A file with its final name is always complete
    const temporaryPath = `${filePath}.${process.pid}-${Date.now()}.tmp`
    try {
      await writeFile(temporaryPath, bytes)
      await rename(temporaryPath, filePath)
    } catch (e) {
      await rm(temporaryPath, { force: true })
      throw e
    }
  }

  async delete(hashes: readonly string[]) {
    const files = (await this.findFiles()).filter((f) =>
      hashes.includes(f.sha256),
    )
    await Promise.all(files.map((f) => rm(f.filePath, { force: true })))
    for (const folder of new Set(files.map((f) => path.dirname(f.filePath)))) {
      // Fails when something else is in it, which stays then
      await rmdir(folder).catch(() => {})
    }
  }

  async findPath(sha256: string): Promise<string | undefined> {
    return (await this.findFiles()).find((f) => f.sha256 === sha256)?.filePath
  }

  private async findFiles() {
    const readFolder = async (folder: string) => {
      try {
        return await readdir(folder, { withFileTypes: true })
      } catch {
        // Nothing has been downloaded yet
        return []
      }
    }
    const folders = (await readFolder(this.directory)).filter((f) =>
      f.isDirectory(),
    )
    const files = await Promise.all(
      folders.map(async ({ name: font }) => {
        const folder = path.join(this.directory, font)
        return (await readFolder(folder)).flatMap((file) => {
          const [, name, sha256] = fileNamePattern.exec(file.name) ?? []
          return file.isFile() && name !== undefined && sha256 !== undefined
            ? [{ sha256, name, font, filePath: path.join(folder, file.name) }]
            : []
        })
      }),
    )
    return files.flat()
  }
}
