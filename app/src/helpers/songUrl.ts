const SONG_PARAM = "song"
const EXTERNAL_MIDI_PARAM = "open"

// The cloud song that an address such as /edit?song=<id> leads to
export const getCloudSongId = (href: string): string | null =>
  new URL(href).searchParams.get(SONG_PARAM) || null

// The MIDI file on another site that an address such as /edit?open=<url> leads to
export const getExternalMidiUrl = (href: string): string | null =>
  new URL(href).searchParams.get(EXTERNAL_MIDI_PARAM) || null

export const withCloudSongId = (
  href: string,
  cloudSongId: string | null,
): string => {
  const url = new URL(href)
  if (cloudSongId === null) {
    url.searchParams.delete(SONG_PARAM)
  } else {
    url.searchParams.set(SONG_PARAM, cloudSongId)
    // An external file that was saved to the cloud is opened from there next time
    url.searchParams.delete(EXTERNAL_MIDI_PARAM)
  }
  return url.href
}
