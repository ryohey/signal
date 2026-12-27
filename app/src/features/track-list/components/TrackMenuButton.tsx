import type { TrackId } from "@signal-app/core"
import { Menu, TouchButton } from "@signal-app/ui"
import MoreIcon from "mdi-react/DotsHorizontalIcon"
import type { FC } from "react"
import { TrackMenu } from "./TrackMenu"

/** Opens the menu of a track where there is no right click. */
export const TrackMenuButton: FC<{ trackId: TrackId }> = ({ trackId }) => (
  // Not a press on the track
  <div
    style={{ marginLeft: "auto", flexShrink: 0 }}
    onMouseDown={(e) => e.stopPropagation()}
  >
    <TrackMenu
      trackId={trackId}
      renderMenu={(items) => (
        <Menu
          trigger={
            <TouchButton
              data-toolbar-action="trackMenu"
              style={{ width: "2.75rem" }}
            >
              <MoreIcon />
            </TouchButton>
          }
        >
          {items}
        </Menu>
      )}
    />
  </div>
)
