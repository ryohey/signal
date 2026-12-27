import { ToolbarButton, Tooltip } from "@signal-app/ui"
import FormatListBulleted from "mdi-react/FormatListBulletedIcon"
import type { FC, MouseEvent } from "react"
import { Localized } from "../../../../localize/useLocalization"
import { useEventList } from "../../../event-list/hooks/useEventList"

export const EventListButton: FC = () => {
  const { setOpen, open } = useEventList()

  return (
    <Tooltip title={<Localized name="event-list" />}>
      <ToolbarButton
        data-toolbar-action="eventList"
        selected={open}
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
