import type { AuthUser, User } from "@signal-app/api"
import { atom, useAtom } from "jotai"
import { atomEffect } from "jotai-effect"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { useEffect } from "react"
import { auth } from "../firebase/firebase"
import { isRunningInElectron } from "../helpers/platform"
import { userRepository } from "../services/repositories"

export function AuthProvider({ children }: { children: React.ReactNode }) {
  useNotifyAuthUserToElectron()
  useAtom(authEffectAtom)
  return children
}

export const useAuth = () => useAtomSlice(authSlice)

function useNotifyAuthUserToElectron() {
  "use no memo"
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

// private atoms, written only by authEffectAtom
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

// effects

const authEffectAtom = atomEffect((_get, set) => {
  let unsubscribe: (() => void) | null = null

  try {
    userRepository.observeAuthUser(async (user) => {
      set(authUserAtom, user)
      unsubscribe?.()

      if (user !== null) {
        unsubscribe = userRepository.observeCurrentUser((user) => {
          set(userAtom, user)
        })
        await createProfileIfNeeded(user)
      }
    })
  } catch (e) {
    console.warn(e)
  }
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
