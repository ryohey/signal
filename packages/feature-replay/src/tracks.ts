import type { SongState } from "./song.ts"

// Tracks go by the name they had when the song was opened, because operations
// can rename them. "#2" is the second track after the conductor track, for
// tracks that are added or moved on the way.
export const findTrackIndex = (
  name: string,
  trackNames: readonly string[],
): number => {
  const position = /^#(\d+)$/.exec(name)
  const index =
    position === null ? trackNames.indexOf(name) : Number(position[1])
  if (index < 0) {
    const names = trackNames.map((n) => JSON.stringify(n)).join(", ")
    throw new Error(`no track named "${name}" (tracks: ${names})`)
  }
  return index
}

// What the app shows for a track without a name.
const shownName = ({ name, channel }: SongState["tracks"][number]) =>
  name !== "" ? name : channel === null ? "Conductor Track" : `Track ${channel}`

export const findTrackByShownName = (song: SongState, shown: string) =>
  song.tracks.findIndex((track) => shownName(track) === shown)
