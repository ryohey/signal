import type { FC } from "react"
import { createLocalization } from "use-l10n"
import localization from "./localization"

export const { LocalizationContext, useLocalization, useCurrentLanguage } =
  createLocalization(localization, "en", [
    [/^fr/, "fr"],
    [/^ja/, "ja"],
    [/^sk/, "sk"],
    [/^zh-Hans/, "zh-Hans"],
    [/^zh-Hant/, "zh-Hant"],
    [/^zh$/, "zh-Hans"],
    [/^zh-TW$/, "zh-Hant"],
    [/^zh-HK$/, "zh-Hant"],
    [/^zh-MO$/, "zh-Hant"],
    [/^zh-CN$/, "zh-Hans"],
    [/^zh-SG$/, "zh-Hans"],
  ])

export type Language = keyof typeof localization
export type LocalizationKey = keyof (typeof localization)[Language]

// The text is alone in an element of its own, so that React does not hold its
// text node. The page translation of browsers replaces text nodes, and React
// throws when a text node that it wants to remove is gone.
// An <option> can only hold text, so use useLocalization there.
export const Localized: FC<{ name: LocalizationKey }> = ({ name }) => (
  <span>{useLocalization()[name]}</span>
)
