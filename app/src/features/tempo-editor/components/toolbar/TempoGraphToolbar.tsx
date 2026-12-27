import { Toolbar } from "@signal-app/ui"
import type { FC } from "react"
import { AutoScrollButton } from "../../../../components/Toolbar/AutoScrollButton"
import { QuantizeSelector } from "../../../../components/Toolbar/QuantizeSelector/QuantizeSelector"
import { Localized } from "../../../../localize/useLocalization"
import { TempoGraphToolSelector } from "./TempoGraphToolSelector"

export const TempoGraphToolbar: FC = () => {
  return (
    <Toolbar>
      <span
        style={{
          fontWeight: "bold",
          marginRight: "2em",
          fontSize: "1rem",
          marginLeft: "0.5rem",
        }}
      >
        <Localized name="tempo" />
      </span>

      <div style={{ flexGrow: "1" }} />

      <TempoGraphToolSelector />

      <QuantizeSelector />

      <AutoScrollButton />
    </Toolbar>
  )
}
