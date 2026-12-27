import type { TrackId } from "@signal-app/core"
import { ContextMenu, type ContextMenuProps } from "@signal-app/ui"
import type { FC } from "react"
import { TrackMenu } from "./TrackMenu"

export interface TrackListContextMenuProps extends ContextMenuProps {
  trackId: TrackId
}

export const TrackListContextMenu: FC<TrackListContextMenuProps> = ({
  trackId,
  ...props
}) => (
  <TrackMenu
    trackId={trackId}
    renderMenu={(items) => <ContextMenu {...props}>{items}</ContextMenu>}
  />
)
