import {
  createContext,
  type FC,
  type ReactNode,
  use,
  useEffect,
  useId,
  useState,
} from "react"

// The menu of the phone layout only has what needs no selection
type EditMenuPlace = "edit" | "compact"

type EditMenuEntry = {
  id: string
  place: EditMenuPlace
  children: ReactNode
}

type EditMenuChildrenContextValue = {
  entries: EditMenuEntry[]
  register: (id: string, place: EditMenuPlace, children: ReactNode) => void
  unregister: (id: string) => void
}

const EditMenuChildrenContext =
  createContext<EditMenuChildrenContextValue | null>(null)

const useEditMenuChildrenContext = () => {
  const context = use(EditMenuChildrenContext)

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
  const [entries, setEntries] = useState<EditMenuEntry[]>([])

  const register = (id: string, place: EditMenuPlace, children: ReactNode) => {
    setEntries((prev) => {
      const index = prev.findIndex((entry) => entry.id === id)

      if (index === -1) {
        return [...prev, { id, place, children }]
      }

      if (prev[index].children === children) {
        return prev
      }

      const next = [...prev]
      next[index] = { id, place, children }
      return next
    })
  }

  const unregister = (id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id))
  }

  const value = { entries, register, unregister }

  return (
    <EditMenuChildrenContext value={value}>{children}</EditMenuChildrenContext>
  )
}

export const useEditMenuChildren = (place: EditMenuPlace = "edit") => {
  const { entries } = useEditMenuChildrenContext()
  return entries.filter((entry) => entry.place === place)
}

const useMenuPortal = (place: EditMenuPlace, children: ReactNode) => {
  const { register, unregister } = useEditMenuChildrenContext()
  const id = useId()

  useEffect(() => {
    register(id, place, children)
    return () => unregister(id)
  }, [children, id, place, register, unregister])
}

export const EditMenuPortal: FC<{ children: ReactNode }> = ({ children }) => {
  useMenuPortal("edit", children)
  return null
}

export const CompactMenuPortal: FC<{ children: ReactNode }> = ({
  children,
}) => {
  useMenuPortal("compact", children)
  return null
}
