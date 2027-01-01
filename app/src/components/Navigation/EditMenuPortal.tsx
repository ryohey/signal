import { ObservableValue } from "@signal-app/observable"
import {
  createContext,
  type FC,
  Fragment,
  type ReactNode,
  use,
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
} from "react"

// The menu of the phone layout only has what needs no selection
type EditMenuPlace = "edit" | "compact"

type EditMenuEntry = {
  id: string
  place: EditMenuPlace
  children: ReactNode
}

// Not React state: the items change with every edit, and setting state in an
// effect each time leaves an update behind for the next commit. After 50 quick
// edits React takes that for an endless loop and throws in the middle of one.
type EditMenuEntries = ObservableValue<readonly EditMenuEntry[]>

const EditMenuEntriesContext = createContext<EditMenuEntries | null>(null)

const useEditMenuEntries = () => {
  const entries = use(EditMenuEntriesContext)

  if (entries === null) {
    throw new Error(
      "The edit menu items must be used within EditMenuChildrenProvider",
    )
  }

  return entries
}

export const EditMenuChildrenProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [entries] = useState<EditMenuEntries>(() => new ObservableValue([]))

  return (
    <EditMenuEntriesContext value={entries}>{children}</EditMenuEntriesContext>
  )
}

/**
 * The items that the current view adds to a menu. Render it inside the menu, so
 * that it is only mounted, and only updates, while the menu is open.
 */
export const EditMenuChildren: FC<{
  place?: EditMenuPlace
  divider?: ReactNode
}> = ({ place = "edit", divider }) => {
  const store = useEditMenuEntries()
  const entries = useSyncExternalStore(
    store.onChanged.subscribe,
    () => store.value,
  )

  return entries
    .filter((entry) => entry.place === place)
    .map((entry) => (
      <Fragment key={entry.id}>
        {divider}
        {entry.children}
      </Fragment>
    ))
}

const useMenuPortal = (place: EditMenuPlace, children: ReactNode) => {
  const store = useEditMenuEntries()
  const id = useId()

  useEffect(() => {
    const entry = { id, place, children }
    const isNew = !store.value.some((e) => e.id === id)
    store.set(
      isNew
        ? [...store.value, entry]
        : store.value.map((e) => (e.id === id ? entry : e)),
    )
  }, [children, id, place, store])

  useEffect(
    () => () => store.set(store.value.filter((e) => e.id !== id)),
    [id, store],
  )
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
