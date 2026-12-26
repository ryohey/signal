import type { SF1Instrument, SF1SoundFont } from "./SF1Client"

export type SF1SoundFontOrder = "popular" | "newest" | "name"

const byNewest = (a: SF1SoundFont, b: SF1SoundFont) =>
  b.updatedAt.localeCompare(a.updatedAt)

// Without numbers, the newest ones come first
const comparators: Record<
  SF1SoundFontOrder,
  (a: SF1SoundFont, b: SF1SoundFont) => number
> = {
  popular: (a, b) => (b.requests ?? 0) - (a.requests ?? 0) || byNewest(a, b),
  newest: byNewest,
  name: (a, b) => a.name.localeCompare(b.name),
}

export const sortSoundFonts = (
  soundFonts: readonly SF1SoundFont[],
  order: SF1SoundFontOrder,
) => [...soundFonts].sort(comparators[order])

const normalize = (text: string) => text.normalize("NFKC").toLowerCase()

/** Whether every word of the query is somewhere in the texts */
const matchesQuery = (query: string, texts: readonly string[]) => {
  const text = normalize(texts.join("\n"))
  return normalize(query)
    .split(/\s+/)
    .every((word) => text.includes(word))
}

export const searchSoundFonts = (
  soundFonts: readonly SF1SoundFont[],
  query: string,
) =>
  soundFonts.filter((f) =>
    matchesQuery(query, [f.id, f.name, f.description, f.author]),
  )

export const searchInstruments = (
  instruments: readonly SF1Instrument[],
  query: string,
) => instruments.filter((i) => matchesQuery(query, [i.id, i.name]))

/**
 * The instruments that fit a rhythm track or another one. Some SoundFonts with
 * a single drum kit have it in a melodic bank, so all are returned if none
 * fits.
 */
export const instrumentsForTrack = (
  instruments: readonly SF1Instrument[],
  isRhythmTrack: boolean,
) => {
  const fitting = instruments.filter((i) => i.isDrum === isRhythmTrack)
  return fitting.length > 0 ? fitting : [...instruments]
}

/** Page of a SoundFont on the website, with its license and copyright */
export const getSoundFontUrl = (id: string) =>
  `https://soundfont.one/soundfonts/?font=${encodeURIComponent(id)}`
