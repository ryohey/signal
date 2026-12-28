import {
  type Song,
  type SongStore,
  songFromMidi,
  songToMidi,
} from "@signal-app/core"
import { base64ToUint8Array, uint8ArrayToBase64 } from "../helpers/base64"

const AUTO_SAVE_KEY = "signal_autosave"
const AUTO_SAVE_FLAG_KEY = "signal_autosave_flag"
const AUTO_SAVE_INTERVAL = 10000 // auto save every 10 seconds

export interface AutoSaveData {
  midiData: string // base64 encoded MIDI binary data
  timestamp: number
}

export class AutoSaveService {
  private intervalId: NodeJS.Timeout | null = null
  private shouldOfferRestore = false

  // The stored copy stays current until the first edit.
  private snapshot: {
    data: string | undefined
    song: Song
    unsubscribe: () => void
  } | null = null

  private setSnapshot(song: Song | null, data?: string) {
    this.snapshot?.unsubscribe()
    this.snapshot = song && {
      data,
      song,
      unsubscribe: song.onContentChanged.subscribe(() =>
        this.setSnapshot(null),
      ),
    }
  }

  constructor(
    private readonly songStore: SongStore,
    private readonly upload?: (
      id: string,
      name: string,
      bytes: Uint8Array,
    ) => Promise<void>,
  ) {
    this.shouldOfferRestore = this.getShouldOfferRestore()
  }

  /**
   * Start periodic auto save
   */
  startAutoSave = () => {
    if (this.intervalId) {
      clearInterval(this.intervalId)
    }

    this.intervalId = setInterval(() => {
      try {
        const song = this.songStore.song
        if (song === this.snapshot?.song) {
          if (
            !song.isSaved &&
            song.cloudSongId !== null &&
            this.snapshot.data
          ) {
            void this.saveCloud(song, song.cloudSongId, this.snapshot.data)
          }
          return
        }
        this.setSnapshot(null)
        if (!song.isSaved) {
          this.save(song)
        }
      } catch (error) {
        console.warn("Auto save failed:", error)
      }
    }, AUTO_SAVE_INTERVAL)
  }

  /**
   * Stop auto save
   */
  stopAutoSave = () => {
    this.setSnapshot(null)
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
  }

  private lastCloudSave:
    | undefined
    | {
        id: string
        name: string
        data: string
        time: number
      }
  private uploading = false

  private async saveCloud(
    song: Song,
    id: string,
    data: string,
    bytes?: Uint8Array,
  ) {
    const previous = this.lastCloudSave
    const name = song.name
    if (
      !this.upload ||
      this.uploading ||
      (previous?.id === id &&
        (Date.now() - previous.time < 60000 ||
          (previous.name === name && previous.data === data)))
    ) {
      return
    }
    this.uploading = true
    try {
      await this.upload(id, name, bytes ?? base64ToUint8Array(data))
      this.lastCloudSave = { id, name, data, time: Date.now() }
    } catch (error) {
      console.warn("Cloud auto save failed:", error)
    } finally {
      this.uploading = false
    }
  }

  private save(song: Song) {
    try {
      const midiBytes = songToMidi(song)
      const base64Data = uint8ArrayToBase64(midiBytes)
      if (song.cloudSongId !== null) {
        void this.saveCloud(song, song.cloudSongId, base64Data, midiBytes)
      }
      const autoSaveData: AutoSaveData = {
        midiData: base64Data,
        timestamp: Date.now(),
      }
      localStorage.setItem(AUTO_SAVE_KEY, JSON.stringify(autoSaveData))
      this.setSnapshot(song, base64Data)
      console.debug("Auto saved song")
    } catch (error) {
      console.warn("Failed to auto save song:", error)
    }
  }

  /**
   * Check if there is an auto saved song
   */
  hasAutoSavedSong = (): boolean => {
    const data = localStorage.getItem(AUTO_SAVE_KEY)
    return data !== null
  }

  /**
   * Restore auto saved song
   */
  restore = (): Song | null => {
    try {
      const data = localStorage.getItem(AUTO_SAVE_KEY)
      if (!data) {
        return null
      }

      const autoSaveData: AutoSaveData = JSON.parse(data)
      const midiBytes = base64ToUint8Array(autoSaveData.midiData)
      const song = songFromMidi(midiBytes)
      this.setSnapshot(song)
      return song
    } catch (error) {
      console.warn("Failed to restore auto saved song:", error)
      return null
    }
  }

  /**
   * Get the last save time of auto saved data
   */
  getLastSaveTime = (): Date | null => {
    try {
      const data = localStorage.getItem(AUTO_SAVE_KEY)
      if (!data) {
        return null
      }

      const autoSaveData: AutoSaveData = JSON.parse(data)
      return new Date(autoSaveData.timestamp)
    } catch {
      return null
    }
  }

  /**
   * Clear auto save data
   */
  clearAutoSave = () => {
    this.setSnapshot(null)
    localStorage.removeItem(AUTO_SAVE_KEY)
  }

  /**
   * Get flag indicating whether to offer restore
   */
  getShouldOfferRestore = (): boolean => {
    return localStorage.getItem(AUTO_SAVE_FLAG_KEY) === "true"
  }

  /**
   * Set flag for restore confirmation
   */
  setShouldOfferRestore = (should: boolean) => {
    this.shouldOfferRestore = should
    if (should) {
      localStorage.setItem(AUTO_SAVE_FLAG_KEY, "true")
    } else {
      localStorage.removeItem(AUTO_SAVE_FLAG_KEY)
    }
  }

  /**
   * Called when user performs explicit save/export/upload/discard actions
   * Reset restore flag and clear auto save data
   */
  onUserExplicitAction = () => {
    this.lastCloudSave = undefined
    this.setShouldOfferRestore(false)
    this.clearAutoSave()
  }

  /**
   * Set restore flag when song is changed
   */
  onSongChanged = () => {
    if (!this.shouldOfferRestore) {
      this.setShouldOfferRestore(true)
    }
  }
}
