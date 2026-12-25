import type { TrackId } from "@signal-app/core"
import type { FC } from "react"
import { useTrackSelector } from "../../../hooks/useTrackSelector"
import { Localized } from "../../../localize/useLocalization"

// Display the track number if there is no name track name for display
export const TrackName: FC<{ trackId: TrackId }> = ({ trackId }) => {
  const name = useTrackSelector(trackId, (track) => track.name)
  const channel = useTrackSelector(trackId, (track) => track.channel)

  if (name && name.length > 0) {
    return <span>{name}</span>
  }
  if (channel === undefined) {
    return (
      <>
        <Localized name="conductor-track" />
      </>
    )
  }
  return (
    <>
      <Localized name="track" /> <span>{channel + 1}</span>
    </>
  )
}
