import { ToolbarButton, Tooltip } from "@signal-app/ui"
import FormatListBulleted from "mdi-react/FormatListBulletedIcon"
import type { FC, MouseEvent } from "react"
import { Localized } from "../../../../localize/useLocalization"
import { useEventList } from "../../../event-list/hooks/useEventList"

export const EventListButton: FC = () => {
  "use memo"
  const { setOpen, isOpen } = useEventList()

  return (
    <Tooltip title={<Localized name="event-list" />}>
      <ToolbarButton
        selected={isOpen}
        onMouseDown={(e: MouseEvent) => {
          e.preventDefault()
          setOpen((prev) => !prev)
        }}
      >
        <FormatListBulleted
          style={{
            width: "1.2rem",
            fill: "currentColor",
          }}
        />
      </ToolbarButton>
    </Tooltip>
  )
}
