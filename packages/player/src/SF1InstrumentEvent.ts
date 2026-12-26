/**
 * Switches a channel to an instrument that has its own SoundFont file (see
 * https://soundfont.one), until the next program change. It follows a program
 * change with a similar sound, for outputs that do not have the instrument.
 */
export interface SF1InstrumentEvent {
  type: "sf1Instrument"
  channel: number
  /** Hash of the file, which identifies the instrument */
  sha256: string
}
