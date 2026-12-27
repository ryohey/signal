import type { FC } from "react"
import { DraggableList } from "../../../components/DraggableList/DraggableList"
import { useMoveTrack } from "../hooks/useMoveTrack"
import { useNonConductorTrackIds } from "../hooks/useNonConductorTrackIds"
import { AddTrackButton } from "./AddTrackButton"
import { TrackListItem } from "./TrackListItem"

export interface TrackListProps {
  onSelectTrack?: () => void
}

export const TrackList: FC<TrackListProps> = ({ onSelectTrack }) => {
  const moveTrack = useMoveTrack()
  const trackIds = useNonConductorTrackIds()

  return (
    <div
      style={{
        overflowY: "auto",
        background: "var(--color-background)",
        minWidth: "14rem",
        flexGrow: 1,
      }}
    >
      <DraggableList
        items={trackIds}
        getItemId={(trackId) => trackId}
        onItemMoved={moveTrack}
        render={(trackId) => (
          <TrackListItem
            key={trackId}
            trackId={trackId}
            onSelect={onSelectTrack}
          />
        )}
      ></DraggableList>
      <AddTrackButton />
    </div>
  )
}
