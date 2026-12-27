import type { TrackColor, TrackId } from "@signal-app/core"
import { MenuItem } from "@signal-app/ui"
import Color from "color"
import { type FC, type MouseEvent, type ReactNode, useState } from "react"
import { useRemoveTrack } from "../../../actions"
import { ColorPicker } from "../../../components/ColorPicker/ColorPicker"
import { useHistory } from "../../../hooks/useHistory"
import { useTrackCallback } from "../../../hooks/useTrackCallback"
import { Localized } from "../../../localize/useLocalization"
import { useAddTrack } from "../hooks/useAddTrack"
import { TrackDialog } from "./TrackDialog"

export interface TrackMenuProps {
  trackId: TrackId
  /** Puts the items into a menu. */
  renderMenu: (items: ReactNode) => ReactNode
}

/**
 * The menu of a track, with the dialogs that it opens. They are next to the
 * menu, because it unmounts its items when it closes.
 */
export const TrackMenu: FC<TrackMenuProps> = ({ trackId, renderMenu }) => {
  const setColor = useTrackCallback(
    trackId,
    (track, color: TrackColor | null) => track.setColor(color),
  )
  const { pushHistory } = useHistory()
  const addTrack = useAddTrack()
  const removeTrack = useRemoveTrack()

  const [isDialogOpened, setDialogOpened] = useState(false)
  const [isColorPickerOpened, setColorPickerOpened] = useState(false)

  const onPickColor = (color: string | null) => {
    pushHistory()
    if (color === null) {
      setColor(null)
      return
    }
    const obj = Color(color)
    setColor({
      red: Math.floor(obj.red()),
      green: Math.floor(obj.green()),
      blue: Math.floor(obj.blue()),
      alpha: 0xff,
    })
  }

  const renderItem = (name: ReactNode, action: () => void) => (
    <MenuItem
      onClick={(e: MouseEvent) => {
        e.stopPropagation()
        action()
      }}
    >
      {name}
    </MenuItem>
  )

  return (
    <>
      {renderMenu(
        <>
          {renderItem(<Localized name="add-track" />, addTrack)}
          {renderItem(<Localized name="delete-track" />, () =>
            removeTrack(trackId),
          )}
          {renderItem(<Localized name="property" />, () =>
            setDialogOpened(true),
          )}
          {renderItem(<Localized name="change-track-color" />, () =>
            setColorPickerOpened(true),
          )}
        </>,
      )}
      <TrackDialog
        trackId={trackId}
        open={isDialogOpened}
        onClose={() => setDialogOpened(false)}
      />
      <ColorPicker
        open={isColorPickerOpened}
        onSelect={onPickColor}
        onClose={() => setColorPickerOpened(false)}
      />
    </>
  )
}
