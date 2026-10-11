import type { FC } from "react"
import { Helmet } from "react-helmet-async"
import { useSong } from "../../hooks/useSong"

export const Head: FC = () => {
  const { filepath, name, isSaved } = useSong()

  const songName =
    filepath.length > 0 ? filepath : name.length > 0 ? name : "New song"

  return (
    <Helmet>
      <title>{`${songName}${isSaved ? "" : " *"} - signal`}</title>
    </Helmet>
  )
}
