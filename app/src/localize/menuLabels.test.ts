import { expect, it } from "vitest"
import {
  getMenuLabels,
  getMenuLanguage,
} from "../../../electron/src/menuLabels"
import localization from "./localization"
import type { Language } from "./useLocalization"

const languages = Object.keys(localization) as Language[]

it.each(languages)(
  "the menu bar of the desktop app has the words of the app in %s",
  (language) => {
    const words: Record<string, string> = localization[language]
    const labels = Object.entries(getMenuLabels(language))
    const shared = labels.filter(([key]) => key in words)
    expect(shared.length).toBeGreaterThan(20)
    expect(shared).toEqual(shared.map(([key]) => [key, words[key]]))
  },
)

it.each([
  ["ja", "ja"],
  ["fr-CA", "fr"],
  ["zh-CN", "zh-Hans"],
  ["zh-TW", "zh-Hant"],
  ["zh-Hant-HK", "zh-Hant"],
  ["en-US", "en"],
  ["de", "en"],
])(
  "the menu bar starts in the language of the system, %s in %s",
  (locale, expected) => {
    expect(getMenuLanguage(locale)).toBe(expected)
  },
)
