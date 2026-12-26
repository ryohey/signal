import type { z } from "zod"
import {
  hashesSchema,
  indexSchema,
  manifestSchema,
  resolvedSchema,
  statsSchema,
} from "./schema"
import { sha256Hex } from "./sha256"

/** A SoundFont of the registry, which has one file per instrument */
export interface SF1SoundFont {
  id: string
  name: string
  description: string
  author: string
  /** SPDX identifier */
  license: string
  /** Of the newest files. Identifies them for getInstruments. */
  packageVersion: string
  /** When the newest files were added, as an ISO 8601 time */
  updatedAt: string
  /**
   * Requests for its files in the last month, or null when the numbers can't
   * be loaded. Each instrument that somebody plays is one request.
   */
  requests: number | null
}

export interface SF1Instrument {
  id: string
  name: string
  /** Path of the file behind the address of the CDN */
  file: string
  size: number
  sha256: string
  /** Where the instrument was in the original SoundFont */
  isDrum: boolean
  bank: number
  program: number
}

/** The registry has no file with the hash */
export class SF1NotFoundError extends Error {
  override readonly name = "SF1NotFoundError"

  constructor(readonly sha256: string) {
    super(`No instrument with the hash ${sha256}`)
  }
}

export interface SF1ClientOptions {
  /** Addresses that have the same files, in the order they are tried */
  mirrors?: readonly string[]
  /** API of jsDelivr, for the newest version and the number of requests */
  dataApi?: string
  fetch?: typeof fetch
}

/** Public addresses that have all npm packages, and so the registry */
export const sf1Mirrors = {
  jsdelivr: "https://cdn.jsdelivr.net/npm/",
  unpkg: "https://unpkg.com/",
} as const

const defaultDataApi = "https://data.jsdelivr.com/v1/"

const indexPackage = "@sf1/index"
const soundFontsPackage = "@sf1/soundfonts"

// Songs come from strangers, and a matching hash does not make a file harmless
const maxFileSize = 100 * 1024 * 1024

/**
 * Reads the sf1 registry (https://soundfont.one), which is a set of static
 * files in npm packages.
 */
export class SF1Client {
  /** Can be changed at any time, for the requests from then on */
  mirrors: readonly string[]
  private readonly dataApi: string
  private readonly fetch: typeof fetch
  private indexPath: Promise<string> | null = null

  constructor(options: SF1ClientOptions = {}) {
    this.mirrors = options.mirrors ?? Object.values(sf1Mirrors)
    this.dataApi = options.dataApi ?? defaultDataApi
    // Wrapped, since fetch must not be called as a method of this object
    this.fetch = options.fetch ?? ((...args) => fetch(...args))
  }

  async getSoundFonts(signal?: AbortSignal): Promise<SF1SoundFont[]> {
    const [{ fonts }, requests] = await Promise.all([
      this.getIndexJson("index.json", indexSchema, signal),
      this.getRequests(signal),
    ])
    return fonts.flatMap(({ files, ...font }) => {
      const newest = files.at(-1)
      if (newest === undefined) {
        return []
      }
      return [
        {
          ...font,
          packageVersion: newest.packageVersion,
          updatedAt: newest.acceptedAt,
          requests:
            requests &&
            files.reduce(
              (sum, file) => sum + (requests.get(file.packageVersion) ?? 0),
              0,
            ),
        },
      ]
    })
  }

  async getInstruments(
    packageVersion: string,
    signal?: AbortSignal,
  ): Promise<SF1Instrument[]> {
    const directory = `${soundFontsPackage}@${packageVersion}`
    const { instruments } = await this.getJson(
      `${directory}/manifest.json`,
      manifestSchema,
      signal,
    )
    return instruments.map((i) => ({ ...i, file: `${directory}/${i.file}` }))
  }

  /**
   * Downloads the SoundFont file with the hash. Throws an SF1NotFoundError when
   * the registry does not have it. Pass the path when it is known, which saves
   * looking it up.
   */
  async getInstrumentFile(
    sha256: string,
    { file, signal }: { file?: string; signal?: AbortSignal } = {},
  ): Promise<ArrayBuffer> {
    const path = file ?? (await this.findFile(sha256, signal))
    if (path === undefined) {
      throw new SF1NotFoundError(sha256)
    }
    return await this.getFromMirrors(path, signal, async (response) => {
      if (Number(response.headers.get("content-length")) > maxFileSize) {
        throw new Error(`The file is too large: ${path}`)
      }
      const data = await response.arrayBuffer()
      if ((await sha256Hex(data)) !== sha256) {
        throw new Error(`The file does not match its hash: ${path}`)
      }
      return data
    })
  }

  private async findFile(sha256: string, signal?: AbortSignal) {
    const hashes = await this.getIndexJson(
      `hashes/${sha256.slice(0, 2)}.json`,
      hashesSchema,
      signal,
    )
    return Object.hasOwn(hashes, sha256) ? hashes[sha256]?.file : undefined
  }

  private async getIndexJson<T extends z.ZodType>(
    file: string,
    schema: T,
    signal?: AbortSignal,
  ): Promise<z.infer<T>> {
    const path = await this.getIndexPath()
    try {
      return await this.getJson(`${path}/${file}`, schema, signal)
    } catch (e) {
      signal?.throwIfAborted()
      if (path === indexPackage) {
        throw e
      }
      // A mirror can be behind, or have no versions
      return await this.getJson(`${indexPackage}/${file}`, schema, signal)
    }
  }

  // A CDN serves the newest version of a package from its cache for days. With
  // its number in the address, new instruments are there right away.
  private getIndexPath(): Promise<string> {
    this.indexPath ??= this.getData(
      `packages/npm/${indexPackage}/resolved`,
      resolvedSchema,
    ).then(
      ({ version }) => `${indexPackage}@${version}`,
      () => {
        // Asks again the next time
        this.indexPath = null
        return indexPackage
      },
    )
    return this.indexPath
  }

  // Each SoundFont is a version of the package. The numbers only decide about
  // the order, so the list works without them.
  private async getRequests(signal?: AbortSignal) {
    try {
      const versions = await this.getData(
        `stats/packages/npm/${soundFontsPackage}/versions?period=month`,
        statsSchema,
        signal,
      )
      return new Map(versions.map((v) => [v.version, v.hits.total]))
    } catch (e) {
      signal?.throwIfAborted()
      console.warn("Failed to load the popularity of the SoundFonts", e)
      return null
    }
  }

  private async getData<T extends z.ZodType>(
    path: string,
    schema: T,
    signal?: AbortSignal,
  ): Promise<z.infer<T>> {
    const response = await this.request(this.dataApi + path, signal)
    return schema.parse(await response.json())
  }

  private getJson<T extends z.ZodType>(
    path: string,
    schema: T,
    signal?: AbortSignal,
  ): Promise<z.infer<T>> {
    return this.getFromMirrors(path, signal, async (response) =>
      schema.parse(await response.json()),
    )
  }

  // Goes on with the next mirror when one fails or has something else
  private async getFromMirrors<T>(
    path: string,
    signal: AbortSignal | undefined,
    read: (response: Response) => Promise<T>,
  ): Promise<T> {
    let error: unknown
    for (const mirror of this.mirrors) {
      try {
        return await read(await this.request(mirror + path, signal))
      } catch (e) {
        signal?.throwIfAborted()
        error = e
      }
    }
    throw error
  }

  private async request(url: string, signal?: AbortSignal) {
    const response = await this.fetch(url, signal ? { signal } : {})
    if (!response.ok) {
      throw new Error(`${response.status}: ${url}`)
    }
    return response
  }
}
