import type { InstrumentReference } from "./reference"

const toWords = (slug: string) => slug.replaceAll("-", " ")

/** What to call the instrument of a reference, even if it can't be found */
export const getInstrumentName = ({
  title,
  registry,
  sha256,
}: InstrumentReference): string =>
  title ??
  (registry ? toWords(registry.instrument) : `sf1:${sha256.slice(0, 8)}`)

/** Also names the SoundFont, to look for the instrument somewhere else */
export const getFullInstrumentName = (
  reference: InstrumentReference,
): string => {
  const name = getInstrumentName(reference)
  const font = reference.font ?? reference.registry?.font
  return font === undefined || font === name ? name : `${name} (${font})`
}
