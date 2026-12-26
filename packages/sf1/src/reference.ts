/**
 * References to instruments, as songs store them. Copied from
 * https://github.com/sf1-registry/soundfonts/blob/main/src/reference.ts (MIT),
 * where docs/reference.md is the specification. Keep the two the same.
 */
export interface InstrumentReference {
  /** Of the SoundFont file with the instrument. Tells if a file is the one. */
  sha256: string
  /** What a registry calls it. For people who look for it. */
  registry?: {
    font: string
    instrument: string
  }
  /**
   * Names of the instrument and of the SoundFont or pack it is from, to look
   * for it or for something similar. Not verified, but safe to show on one line.
   */
  title?: string
  font?: string
  /** Name of the registry that the path is from, if it is not sf1 itself */
  from?: string
}

const maxLength = 4096
const maxTitleLength = 100
const nameKeys = ["title", "font", "from"] as const

const slug = "[a-z0-9]+(?:-[a-z0-9]+)*"
const pattern = new RegExp(
  `^sf1:(?:(${slug})/(${slug}))?@sha256:([0-9a-f]{64})(?:\\?(.+))?$`,
)
const parameterPattern =
  /^([a-z][a-z0-9-]*)=((?:[A-Za-z0-9._~-]|%[0-9A-F]{2})+)$/

/**
 * Reads a reference, or returns null for anything that is not exactly one.
 * Nothing is trimmed, lower-cased or repaired: programs that repair input in
 * different ways end up with different instruments.
 */
export function parseReference(text: string): InstrumentReference | null {
  const match = text.length > maxLength ? null : pattern.exec(text)
  if (match === null) {
    return null
  }
  const [, font, instrument, sha256, query] = match
  const parameters = parseParameters(query)
  if (parameters === null || sha256 === undefined) {
    return null
  }
  const reference: InstrumentReference = { sha256 }
  if (font !== undefined && instrument !== undefined) {
    if (font.length > 50) {
      return null
    }
    reference.registry = { font, instrument }
  }

  // Never a reason to refuse: what is printable depends on the Unicode version
  for (const key of nameKeys) {
    const name = toTitle(parameters.get(key) ?? "")
    if (name !== undefined) {
      reference[key] = name
    }
  }
  return reference
}

/**
 * Writes a reference. It has to have a name, because nobody can look for a hash
 * when the file is gone.
 */
export function formatReference(reference: InstrumentReference): string {
  const { sha256, registry } = reference
  const names = nameKeys.flatMap((key) => {
    const name = toTitle(reference[key] ?? "")
    return name === undefined ? [] : [`${key}=${encode(name)}`]
  })
  if (registry === undefined && toTitle(reference.title ?? "") === undefined) {
    throw new Error("A reference without a registry name needs a title")
  }
  const path =
    registry === undefined ? "" : `${registry.font}/${registry.instrument}`
  const query = names.length === 0 ? "" : `?${names.join("&")}`
  const text = `sf1:${path}@sha256:${sha256}${query}`
  if (parseReference(text) === null) {
    throw new Error("The reference has a value that is not allowed")
  }
  return text
}

/**
 * Makes text safe to show: one line, no control characters, and none that are
 * invisible or change the direction of the text around them.
 */
export function toTitle(text: string): string | undefined {
  const line = text.replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cs}\p{Z}]+/gu, " ").trim()
  const title = [...line].slice(0, maxTitleLength).join("").trim()
  return title === "" ? undefined : title
}

function parseParameters(query?: string): Map<string, string> | null {
  const parameters = new Map<string, string>()
  if (query === undefined) {
    return parameters
  }
  for (const item of query.split("&")) {
    const match = parameterPattern.exec(item)
    if (match === null) {
      return null
    }
    const [, key, value] = match as unknown as [string, string, string]
    // Programs disagree about which of two values counts
    if (parameters.has(key)) {
      return null
    }
    try {
      parameters.set(key, decodeURIComponent(value))
    } catch {
      return null
    }
  }
  return parameters
}

const encode = (text: string) =>
  encodeURIComponent(text).replace(
    /[!'()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  )

/** A reference in a text event of a MIDI file, for one MIDI channel */
export interface MidiReference {
  reference: InstrumentReference
  /** From 1 to 16 */
  channel: number
}

export function parseMidiText(text: string): MidiReference | null {
  const match = /^(\S+) channel=([1-9]|1[0-6])$/.exec(text)
  if (match === null) {
    return null
  }
  const reference = parseReference(match[1] as string)
  return reference === null ? null : { reference, channel: Number(match[2]) }
}

export function formatMidiText({ reference, channel }: MidiReference): string {
  const text = `${formatReference(reference)} channel=${channel}`
  if (parseMidiText(text) === null) {
    throw new Error("The channel has to be from 1 to 16")
  }
  return text
}
