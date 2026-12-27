import { Sheet } from "@signal-app/ui"
import { type FC, Fragment } from "react"
import { Localized } from "../../localize/useLocalization"
import { useEditMenuChildren } from "../Navigation/EditMenuPortal"

/** All that is in the edit menu on a larger screen. */
export const EditSheet: FC<{
  open: boolean
  onOpenChange: (open: boolean) => void
}> = (props) => {
  const entries = useEditMenuChildren()
  return (
    <Sheet {...props} title={<Localized name="edit" />}>
      {entries.map(({ id, children }) => (
        <Fragment key={id}>{children}</Fragment>
      ))}
    </Sheet>
  )
}
