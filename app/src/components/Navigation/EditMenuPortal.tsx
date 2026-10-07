import {
  createContext,
  type FC,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useState,
} from "react"

type EditMenuEntry = {
  id: string
  children: ReactNode
}

type EditMenuChildrenContextValue = {
  entries: EditMenuEntry[]
  register: (id: string, children: ReactNode) => void
  unregister: (id: string) => void
}

const EditMenuChildrenContext =
  createContext<EditMenuChildrenContextValue | null>(null)

const useEditMenuChildrenContext = () => {
  "use memo"
  const context = useContext(EditMenuChildrenContext)

  if (context === null) {
    throw new Error(
      "EditMenuChildren must be used within EditMenuChildrenProvider",
    )
  }

  return context
}

export const EditMenuChildrenProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  "use memo"
  const [entries, setEntries] = useState<EditMenuEntry[]>([])

  const register = (id: string, children: ReactNode) => {
    setEntries((prev) => {
      const index = prev.findIndex((entry) => entry.id === id)

      if (index === -1) {
        return [...prev, { id, children }]
      }

      if (prev[index].children === children) {
        return prev
      }

      const next = [...prev]
      next[index] = { id, children }
      return next
    })
  }

  const unregister = (id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id))
  }

  const value = { entries, register, unregister }

  return (
    <EditMenuChildrenContext.Provider value={value}>
      {children}
    </EditMenuChildrenContext.Provider>
  )
}

export const useEditMenuChildren = () => {
  "use memo"
  const { entries } = useEditMenuChildrenContext()
  return entries
}

export const EditMenuPortal: FC<{ children: ReactNode }> = ({ children }) => {
  "use memo"
  const { register, unregister } = useEditMenuChildrenContext()
  const id = useId()

  useEffect(() => {
    register(id, children)
    return () => unregister(id)
  }, [children, id, register, unregister])

  return null
}
