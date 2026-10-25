import type { AuthUser, User } from "@signal-app/api"
import { atom, useStore } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { useEffect } from "react"
import { auth } from "../firebase/firebase"
import { isRunningInElectron } from "../helpers/platform"
import { userRepository } from "../services/repositories"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  useNotifyAuthUserToElectron()
  useObserveAuthUser()
  return children
}

export const useAuth = () => useAtomSlice(authSlice)

function useNotifyAuthUserToElectron() {
  useEffect(() => {
    try {
      userRepository.observeAuthUser(async (user) => {
        if (isRunningInElectron()) {
          window.electronAPI.authStateChanged(user !== null)
        }
      })
    } catch (e) {
      console.warn(e)
    }
  }, [])
}

// keep the auth user and its profile in sync with Firebase
function useObserveAuthUser() {
  const store = useStore()

  useEffect(() => {
    let unsubscribeAuthUser: (() => void) | null = null
    let unsubscribeUser: (() => void) | null = null

    try {
      unsubscribeAuthUser = userRepository.observeAuthUser(async (authUser) => {
        store.set(authUserAtom, authUser)
        unsubscribeUser?.()
        unsubscribeUser = null

        if (authUser !== null) {
          unsubscribeUser = userRepository.observeCurrentUser((user) => {
            store.set(userAtom, user)
          })
          await createProfileIfNeeded(authUser)
        }
      })
    } catch (e) {
      console.warn(e)
    }

    return () => {
      unsubscribeAuthUser?.()
      unsubscribeUser?.()
    }
  }, [store])
}

// private atoms, written only by useObserveAuthUser
const authUserAtom = atom<AuthUser | null>(null)
const userAtom = atom<User | null>(null)

const authSlice = atomSlice({
  state: {
    authUser: atom((get) => get(authUserAtom)),
    user: atom((get) => get(userAtom)),
    isLoggedIn: atom((get) => get(authUserAtom) !== null),
  },
  actions: {
    signOut: atom(null, () => auth.signOut()),
  },
})

// Create user profile if not exists
async function createProfileIfNeeded(authUser: AuthUser) {
  const user = await userRepository.getCurrentUser()
  if (user === null) {
    const newUserData = {
      name: authUser.displayName ?? "",
      bio: "",
    }
    await userRepository.create(newUserData)
  }
}
