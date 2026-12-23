import styled from "@emotion/styled"
import type { FC } from "react"
import { DraggableList } from "../../../components/DraggableList/DraggableList"
import { useMoveTrack } from "../hooks/useMoveTrack"
import { useNonConductorTrackIds } from "../hooks/useNonConductorTrackIds"
import { AddTrackButton } from "./AddTrackButton"
import { TrackListItem } from "./TrackListItem"

const List = styled.div`
  overflow-y: auto;
  background: var(--color-background);
  min-width: 14rem;
  flex-grow: 1;
`

export const TrackList: FC = () => {
  const moveTrack = useMoveTrack()
  const trackIds = useNonConductorTrackIds()

  return (
    <List>
      <DraggableList
        items={trackIds}
        getItemId={(trackId) => trackId}
        onItemMoved={moveTrack}
        render={(trackId) => <TrackListItem key={trackId} trackId={trackId} />}
      ></DraggableList>
      <AddTrackButton />
    </List>
  )
}
