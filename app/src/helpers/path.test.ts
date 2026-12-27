import { expect, it } from "vitest"
import { getNameFromUrl } from "./path"

it.each([
  ["https://a.b/songs/Morning%20Walk.mid", "Morning Walk"],
  ["https://a.b/%E6%9C%9D.mid?download=1#top", "朝"],
  ["https://a.b/a%2Fb.c.midi", "a/b.c"],
  ["https://a.b/no-extension", "no-extension"],
  // Shift_JIS
  ["https://a.b/%92%A9.mid", "%92%A9"],
  ["https://a.b/", ""],
])("names the song at %s %s", (url, name) => {
  expect(getNameFromUrl(url)).toBe(name)
})
