import { Toolbar } from "@signal-app/ui"
import type { FC } from "react"
import { AutoScrollButton } from "../../../components/Toolbar/AutoScrollButton"
import { QuantizeSelector } from "../../../components/Toolbar/QuantizeSelector/QuantizeSelector"
import { useIsCompact } from "../../../hooks/useIsCompact"
import { Localized } from "../../../localize/useLocalization"

export const ArrangeToolbar: FC = () => {
  const isCompact = useIsCompact()
  return (
    <Toolbar>
      {!isCompact && (
        <div
          style={{
            fontWeight: "bold",
            fontSize: "1rem",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "14rem",
            minWidth: "3em",
            marginLeft: "0.5rem",
          }}
        >
          <Localized name="arrangement-view" />
        </div>
      )}

      <div style={{ flexGrow: "1" }} />

      <QuantizeSelector />

      <AutoScrollButton />
    </Toolbar>
  )
}
