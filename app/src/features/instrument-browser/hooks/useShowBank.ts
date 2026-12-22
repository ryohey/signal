import { useAtom } from "jotai"
import { atomWithStorage } from "jotai/utils"

/**
 * Whether the instrument browser shows the bank lists, kept across sessions.
 */
export const useShowBank = () => useAtom(showBankAtom)

// atoms
const showBankAtom = atomWithStorage(
  "instrumentBrowserShowBank",
  false,
  undefined,
  { getOnInit: true },
)
