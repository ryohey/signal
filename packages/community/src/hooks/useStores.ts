import { createContext, use } from "react"
import type RootStore from "../stores/RootStore.js"

export const StoreContext = createContext<RootStore>(
  null as unknown as RootStore, // never use default value
)
export const useStores = () => use(StoreContext)
