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

/** Keeps downloaded sf1 instruments, so they are there without a connection */
export interface InstrumentCache {
  list(): Promise<CachedInstrument[]>
  read(sha256: string): Promise<ArrayBuffer | null>
  save(info: InstrumentInfo, data: ArrayBuffer): Promise<void>
  delete(hashes: readonly string[]): Promise<void>
}

/** Files in a folder, for the desktop app */
export class FileInstrumentCache implements InstrumentCache {
  list() {
    return window.electronAPI.listCachedInstruments()
  }

  read(sha256: string) {
    return window.electronAPI.readCachedInstrument(sha256)
  }

  save(info: InstrumentInfo, data: ArrayBuffer) {
    return window.electronAPI.saveCachedInstrument(info, data)
  }

  delete(hashes: readonly string[]) {
    return window.electronAPI.deleteCachedInstruments(hashes)
  }
}

const DB_NAME = "sf1-instruments"
// The data is apart from the rest, so that the list does not read it
const INFO_STORE = "info"
const DATA_STORE = "data"

const toPromise = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

const whenComplete = (transaction: IDBTransaction) =>
  new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onabort = () => reject(transaction.error)
  })

export class IndexedDBInstrumentCache implements InstrumentCache {
  private db: Promise<IDBDatabase> | null = null

  async list(): Promise<CachedInstrument[]> {
    const db = await this.open()
    return await toPromise(
      db.transaction(INFO_STORE).objectStore(INFO_STORE).getAll(),
    )
  }

  async read(sha256: string): Promise<ArrayBuffer | null> {
    const db = await this.open()
    const data = await toPromise(
      db.transaction(DATA_STORE).objectStore(DATA_STORE).get(sha256),
    )
    return data ?? null
  }

  async save(info: InstrumentInfo, data: ArrayBuffer) {
    await this.write((infoStore, dataStore) => {
      const item: CachedInstrument = {
        ...info,
        size: data.byteLength,
        downloadedAt: Date.now(),
      }
      infoStore.put(item, info.sha256)
      dataStore.put(data, info.sha256)
    })
  }

  async delete(hashes: readonly string[]) {
    await this.write((infoStore, dataStore) => {
      for (const sha256 of hashes) {
        infoStore.delete(sha256)
        dataStore.delete(sha256)
      }
    })
  }

  private async write(
    change: (infoStore: IDBObjectStore, dataStore: IDBObjectStore) => void,
  ) {
    const db = await this.open()
    const transaction = db.transaction([INFO_STORE, DATA_STORE], "readwrite")
    change(
      transaction.objectStore(INFO_STORE),
      transaction.objectStore(DATA_STORE),
    )
    await whenComplete(transaction)
  }

  private open(): Promise<IDBDatabase> {
    this.db ??= this.openDatabase().catch((e) => {
      this.db = null
      throw e
    })
    return this.db
  }

  private async openDatabase() {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore(INFO_STORE)
      request.result.createObjectStore(DATA_STORE)
    }
    return await toPromise(request)
  }
}
