const RECORD_SIZE = 38
const PROGRAM_OFFSET = 20
const BANK_OFFSET = 22
const DRUM_BANK = 128

const findPresetHeaders = (view: DataView) => {
  const readId = (offset: number) =>
    String.fromCharCode(...[0, 1, 2, 3].map((i) => view.getUint8(offset + i)))
  // RIFF <size> sfbk, then chunks. The headers are in the pdta list.
  const find = (id: string, start: number, end: number): number | null => {
    let offset = start
    while (offset + 8 <= end) {
      const size = view.getUint32(offset + 4, true)
      const body = offset + 8
      const name = readId(offset)
      if (name === id) {
        return offset
      }
      if (name === "LIST" && body + 4 <= end && readId(body) === "pdta") {
        return find(id, body + 4, Math.min(body + size, end))
      }
      offset = body + size + (size % 2)
    }
    return null
  }
  return view.byteLength >= 12 ? find("phdr", 12, view.byteLength) : null
}

/**
 * Returns a copy of a SoundFont file with a single instrument that has it at
 * another program, in the bank for drums or in bank 0.
 */
export const setPresetAddress = (
  data: ArrayBuffer,
  program: number,
  isDrum: boolean,
): ArrayBuffer => {
  const copy = data.slice(0)
  const view = new DataView(copy)
  const offset = findPresetHeaders(view)
  // The last record only marks the end
  if (
    offset === null ||
    view.getUint32(offset + 4, true) < RECORD_SIZE * 2 ||
    offset + 8 + RECORD_SIZE > view.byteLength
  ) {
    throw new Error("The SoundFont has no instrument")
  }
  const record = offset + 8
  view.setUint16(record + PROGRAM_OFFSET, program, true)
  view.setUint16(record + BANK_OFFSET, isDrum ? DRUM_BANK : 0, true)
  return copy
}
