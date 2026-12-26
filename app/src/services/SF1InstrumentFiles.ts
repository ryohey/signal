import {
  getInstrumentName,
  type InstrumentReference,
  type SF1Client,
  sha256Hex,
} from "@signal-app/sf1"
import type { InstrumentCache } from "./InstrumentCache"

/** Reads instruments from the cache, and downloads those it does not have */
export class SF1InstrumentFiles {
  constructor(
    private readonly client: Pick<SF1Client, "getInstrumentFile">,
    private readonly cache: Pick<InstrumentCache, "read" | "save">,
  ) {}

  async get(
    reference: InstrumentReference,
    options?: { file?: string; signal?: AbortSignal },
  ): Promise<ArrayBuffer> {
    const { sha256, font, registry } = reference
    const cached = await this.readCache(sha256)
    options?.signal?.throwIfAborted()
    if (cached !== null) {
      return cached
    }
    const data = await this.client.getInstrumentFile(sha256, options)
    try {
      await this.cache.save(
        {
          sha256,
          name: getInstrumentName(reference),
          font: font ?? registry?.font ?? "",
        },
        data,
      )
    } catch (e) {
      // It plays without, for example when the disk is full
      console.warn("Failed to keep an sf1 instrument", e)
    }
    return data
  }

  private async readCache(sha256: string) {
    try {
      const data = await this.cache.read(sha256)
      // Files on the disk can be changed by others
      return data !== null && (await sha256Hex(data)) === sha256 ? data : null
    } catch (e) {
      console.warn("Failed to read a cached sf1 instrument", e)
      return null
    }
  }
}
