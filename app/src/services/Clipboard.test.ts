import { describe, expect, it } from "vitest"
import { readJSONFromClipboard } from "./Clipboard"

const paste = (text: string) =>
  readJSONFromClipboard({
    clipboardData: { getData: () => text },
  } as unknown as ClipboardEvent)

describe("readJSONFromClipboard", () => {
  it("returns the copied object", () => {
    expect(paste('{"type":"piano_notes"}')).toEqual({ type: "piano_notes" })
  })

  it("returns null for ordinary text", () => {
    expect(paste("https://example.com")).toBeNull()
    expect(paste("")).toBeNull()
  })
})
