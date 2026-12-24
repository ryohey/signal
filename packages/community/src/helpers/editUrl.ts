// Opens the song in the app, which only works for the owner
export const getEditUrl = (songId: string) =>
  `/edit?song=${encodeURIComponent(songId)}`
