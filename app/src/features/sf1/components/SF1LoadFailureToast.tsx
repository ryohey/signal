import { getFullInstrumentName } from "@signal-app/sf1"
import { useToast } from "dialog-hooks"
import type { FC } from "react"
import {
  type LocalizationKey,
  useLocalization,
} from "../../../localize/useLocalization"
import type { SF1LoadFailure } from "../../../services/SF1InstrumentLoader"
import { useSF1LoadFailure } from "../hooks/useSF1LoadFailure"

// A song can miss a whole band, and the toast only shows for a few seconds
const MAX_NAMES = 3

/** Tells which sf1 instruments of the song are missing */
export const SF1LoadFailureToast: FC = () => {
  const toast = useToast()
  const localized = useLocalization()

  const getMessage = (
    key: LocalizationKey,
    failures: readonly SF1LoadFailure[],
  ) => {
    if (failures.length === 0) {
      return []
    }
    const names = failures
      .slice(0, MAX_NAMES)
      .map((f) => getFullInstrumentName(f.reference))
      .join(", ")
    const rest = failures.length - MAX_NAMES
    return [`${localized[key]} ${names}${rest > 0 ? ` (+${rest})` : ""}`]
  }

  useSF1LoadFailure((failures) =>
    toast.error(
      [
        ...getMessage(
          "sf1-instrument-not-found",
          failures.filter((f) => f.isNotFound),
        ),
        ...getMessage(
          "sf1-instrument-load-failed",
          failures.filter((f) => !f.isNotFound),
        ),
      ].join(" / "),
    ),
  )

  return null
}
