import { existsSync, readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { getFactorySoundFontUrls } from "./factorySoundFont"

const file = (name: string) =>
  new URL(`../../../../../electron/assets/soundfonts/${name}`, import.meta.url)
const { version } = JSON.parse(readFileSync(file("package.json"), "utf8"))

it.each(["A320U.sf2", "A320U_drums.sf2"] as const)(
  "%s has the addresses of the published version",
  (name) => {
    expect(existsSync(file(name))).toBe(true)
    expect(getFactorySoundFontUrls(name).slice(1)).toEqual([
      `https://unpkg.com/@signal-app/soundfonts@${version}/${name}`,
      `/assets/soundfonts/${version}/${name}`,
    ])
  },
)
