import type { Account } from "@signal-app/api"
import { isRunningInElectron } from "@signal-app/core"
import { atom, useStore } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { useEffect } from "react"
import { cloud } from "../services/cloud"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  useObserveAccount()
  return children
}

export const useAuth = () => useAtomSlice(authSlice)

// keep the atom and the desktop app in sync with who is signed in
function useObserveAccount() {
  const store = useStore()

  useEffect(
    () =>
      cloud?.auth.onAccountChanged((account) => {
        store.set(accountAtom, account)
        if (isRunningInElectron()) {
          window.electronAPI.authStateChanged(account !== null)
        }
      }),
    [store],
  )
}

// private atom, written only by useObserveAccount
const accountAtom = atom<Account | null>(null)

const authSlice = atomSlice({
  state: {
    account: atom((get) => get(accountAtom)),
    isLoggedIn: atom((get) => get(accountAtom) !== null),
  },
  actions: {
    signOut: atom(null, () => cloud?.auth.signOut()),
  },
})
