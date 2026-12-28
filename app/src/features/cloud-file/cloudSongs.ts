import { type Song, songToMidi } from "@signal-app/core"
import { getCloud } from "../../services/cloud"
import { reportFailure } from "../../services/reportFailure"
import {
  getKnownVersion,
  setKnownVersion,
  whileSaving,
} from "./cloudSongVersion"

/** An entry of the list of the user's songs */
export interface CloudSong {
  id: string
  name: string
  createdAt: Date
  updatedAt: Date
}

const songs = () => getCloud().api.songs

const toError = async (res: { text(): Promise<string> }) => {
  const text = await res.text()
  try {
    return new Error(JSON.parse(text).error)
  } catch {
    return new Error(text)
  }
}

const assertOk = async (res: { ok: boolean; text(): Promise<string> }) => {
  if (!res.ok) {
    throw await toError(res)
  }
}

const listPage = async (userId: string, cursor: string | null) => {
  const res = await reportFailure(
    getCloud().api.users[":id"].songs.$get({
      param: { id: userId },
      query: { limit: "100", ...(cursor !== null && { cursor }) },
    }),
  )
  if (!res.ok) {
    throw await toError(res)
  }
  return res.json()
}

export const listOwnSongs = async (): Promise<CloudSong[]> => {
  const account = await getCloud().auth.getAccount()
  if (account === null) {
    throw new Error("You must be logged in to get songs from the cloud")
  }
  const result: CloudSong[] = []
  let cursor: string | null = null
  do {
    const page: Awaited<ReturnType<typeof listPage>> = await listPage(
      account.id,
      cursor,
    )
    result.push(
      ...page.songs.map(({ id, name, createdAt, updatedAt }) => ({
        id,
        name,
        createdAt: new Date(createdAt),
        updatedAt: new Date(updatedAt),
      })),
    )
    cursor = page.nextCursor
  } while (cursor !== null)
  return result
}

/** null: there is no such song, or it is private and belongs to somebody else */
export const getCloudSong = async (id: string) => {
  const res = await reportFailure(songs()[":id"].$get({ param: { id } }))
  if (res.status === 404) {
    return null
  }
  if (!res.ok) {
    throw await toError(res)
  }
  return res.json()
}

export const getCloudSongMidi = async (id: string): Promise<Uint8Array> => {
  const res = await reportFailure(songs()[":id"].midi.$get({ param: { id } }))
  await assertOk(res)
  const updatedAt = res.headers.get("Song-Updated-At")
  if (updatedAt !== null) {
    setKnownVersion(id, updatedAt)
  }
  return new Uint8Array(await res.arrayBuffer())
}

const toForm = (song: Song) => ({
  name: song.name,
  midi: new File([new Uint8Array(songToMidi(song))], "song.mid", {
    type: "audio/midi",
  }),
})

export const createCloudSong = async (song: Song): Promise<string> => {
  const res = await reportFailure(songs().$post({ form: toForm(song) }))
  if (!res.ok) {
    throw await toError(res)
  }
  const { id, updatedAt } = await res.json()
  setKnownVersion(id, updatedAt)
  return id
}

/** Somebody else saved the song, and saving it now would undo that */
export class CloudSongChangedError extends Error {
  override readonly name = "CloudSongChangedError"
}

export const updateCloudSong = (
  id: string,
  song: Song,
  { overwrite }: { overwrite: boolean },
) =>
  whileSaving(async () => {
    const ifUpdatedAt = overwrite ? undefined : getKnownVersion(id)
    const res = await reportFailure(
      songs()[":id"].$put({
        param: { id },
        form: {
          ...toForm(song),
          ...(ifUpdatedAt !== undefined && { ifUpdatedAt }),
        },
      }),
    )
    if (res.status === 409) {
      throw new CloudSongChangedError()
    }
    if (!res.ok) {
      throw await toError(res)
    }
    setKnownVersion(id, (await res.json()).updatedAt)
  })

export const deleteCloudSong = async (id: string) =>
  assertOk(await reportFailure(songs()[":id"].$delete({ param: { id } })))

export const publishCloudSong = async (id: string) =>
  assertOk(await reportFailure(songs()[":id"].publish.$post({ param: { id } })))

export const unpublishCloudSong = async (id: string) =>
  assertOk(
    await reportFailure(songs()[":id"].unpublish.$post({ param: { id } })),
  )

/** Loads a MIDI file of another site, which browsers do not allow themselves */
export const getExternalMidi = async (url: string): Promise<Uint8Array> => {
  const res = await reportFailure(getCloud().api.midi.$get({ query: { url } }))
  await assertOk(res)
  return new Uint8Array(await res.arrayBuffer())
}

export interface Version {
  id: string
  name: string
  label: string | null
  kind: "manual" | "auto" | "named"
  createdAt: string
}

// The 0.4 Hono client resolves routes dynamically. Keep the new route types
// here until the generated API declarations include them.
type VersionParam = { param: { id: string; version: string } }
interface VersionRoutes {
  $get(input: { param: { id: string } }): Promise<Response>
  $post(input: {
    param: { id: string }
    form: { name: string; midi: File; label?: string }
  }): Promise<Response>
  ":version": {
    $get(input: VersionParam): Promise<Response>
    $put(input: VersionParam & { json: { label: string } }): Promise<Response>
  }
}
const versions = () =>
  (songs()[":id"] as unknown as { versions: VersionRoutes }).versions

export async function listVersions(id: string): Promise<Version[]> {
  const res = await reportFailure(versions().$get({ param: { id } }))
  await assertOk(res)
  return (await res.json()).versions
}

export async function saveVersion(
  id: string,
  name: string,
  bytes: Uint8Array,
  label?: string,
) {
  const midi = new File([new Uint8Array(bytes)], "song.mid", {
    type: "audio/midi",
  })
  await assertOk(
    await reportFailure(
      versions().$post({
        param: { id },
        form: { name, midi, ...(label && { label }) },
      }),
    ),
  )
}

export async function renameVersion(
  id: string,
  version: string,
  label: string,
) {
  await assertOk(
    await reportFailure(
      versions()[":version"].$put({
        param: { id, version },
        json: { label },
      }),
    ),
  )
}

export async function getVersionMidi(id: string, version: string) {
  const res = await reportFailure(
    versions()[":version"].$get({ param: { id, version } }),
  )
  await assertOk(res)
  return new Uint8Array(await res.arrayBuffer())
}
