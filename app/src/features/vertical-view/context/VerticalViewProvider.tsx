import { type FC, type ReactNode, useEffect } from "react"
import { songStore } from "../../../services/services"
import { useShownTrackId } from "../hooks/useVerticalView"

/** Goes back to all tracks when another song is opened. */
export const VerticalViewProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { setShownTrackId } = useShownTrackId()

  useEffect(
    () => songStore.subscribeSongLoaded(() => setShownTrackId(null)),
    [setShownTrackId],
  )

  return <>{children}</>
}
