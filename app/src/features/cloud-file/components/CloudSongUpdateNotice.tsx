import { css } from "@emotion/react"
import { Button, PrimaryButton } from "@signal-app/ui"
import { useDialog, useProgress, useToast } from "dialog-hooks"
import { type FC, useState } from "react"
import { useSongCallback } from "../../../hooks/useSongCallback"
import { Localized, useLocalization } from "../../../localize/useLocalization"
import { useCloudSongUpdate } from "../hooks/useCloudSongUpdate"
import { useReloadSong } from "../hooks/useReloadSong"

const noticeStyle = css`
  position: fixed;
  top: 4rem;
  left: 50%;
  transform: translateX(-50%);
  width: max-content;
  max-width: calc(100vw - 2rem);
  box-sizing: border-box;
  z-index: 10;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem 1rem;
  padding: 0.75rem 1rem;
  border-radius: 0.5rem;
  background: var(--color-background-secondary);
  box-shadow: 0 0.5rem 3rem var(--color-shadow);
  font-size: 0.8rem;

  p {
    margin: 0;
    flex-grow: 1;
  }
`

/** Offers the newest version after somebody else saved the open song */
export const CloudSongUpdateNotice: FC = () => {
  const update = useCloudSongUpdate()
  const [dismissed, setDismissed] = useState<string | null>(null)
  const isSaved = useSongCallback((song) => song.isSaved)
  const reloadSong = useReloadSong()
  const dialog = useDialog()
  const toast = useToast()
  const { show: showProgress } = useProgress()
  const localized = useLocalization()

  if (update === null || update === dismissed) {
    return null
  }

  const onClickReload = async () => {
    if (!isSaved()) {
      const res = await dialog.show({
        title: localized["reload-loses-changes"],
        actions: [
          { title: localized["reload-song"], key: "reload" },
          { title: localized["cancel"], key: "cancel" },
        ],
      })
      if (res !== "reload") {
        return
      }
    }
    const closeProgress = showProgress(localized["loading-file"])
    await reloadSong()
      .catch((e: Error) => toast.error(e.message))
      .finally(closeProgress)
  }

  return (
    <div css={noticeStyle} role="status">
      <p>
        <Localized name="cloud-song-updated" />
      </p>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <PrimaryButton onClick={onClickReload}>
          <Localized name="reload-song" />
        </PrimaryButton>
        <Button onClick={() => setDismissed(update)}>
          <Localized name="close" />
        </Button>
      </div>
    </div>
  )
}
