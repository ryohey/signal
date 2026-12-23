import { useTheme } from "@emotion/react"
import styled from "@emotion/styled"
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  PrimaryButton,
} from "@signal-app/ui"
import { useToast } from "dialog-hooks"
import OpenInNewIcon from "mdi-react/OpenInNewIcon"
import { type FC, useEffect, useEffectEvent, useState } from "react"
import {
  usePublishSong,
  useUnpublishSong,
} from "../../features/cloud-file/hooks/cloudSong"
import { useRootView } from "../../hooks/useRootView"
import { useSongSelector } from "../../hooks/useSongSelector"
import { Localized, useLocalization } from "../../localize/useLocalization"
import { cloudSongRepository } from "../../services/repositories"
import { LinkShare } from "../ui/LinkShare"

type PublishState = "publishable" | "published" | "notPublishable"

export const PublishDialog: FC = () => {
  const { openPublishDialog: open, setOpenPublishDialog } = useRootView()
  const cloudSongId = useSongSelector((song) => song.cloudSongId)
  const publishSong = usePublishSong()
  const unpublishSong = useUnpublishSong()
  const [publishState, setPublishState] =
    useState<PublishState>("notPublishable")
  const [isLoading, setIsLoading] = useState(true)
  const toast = useToast()
  const theme = useTheme()
  const localized = useLocalization()

  const onOpen = useEffectEvent(async () => {
    setIsLoading(true)
    if (cloudSongId === null) {
      setPublishState("notPublishable")
      setIsLoading(false)
      return
    }
    const cloudSong = await cloudSongRepository.get(cloudSongId)
    setPublishState(cloudSong?.isPublic ? "published" : "publishable")
    setIsLoading(false)
  })

  useEffect(() => {
    if (open) {
      onOpen()
    }
  }, [open])

  const onClose = () => setOpenPublishDialog(false)

  const onClickPublish = async () => {
    try {
      setIsLoading(true)
      await publishSong()
      setPublishState("published")
      toast.success(localized["song-published"])
    } catch (e) {
      toast.error((e as Error).message)
    }
    setIsLoading(false)
  }

  const onClickUnpublish = async () => {
    try {
      setIsLoading(true)
      await unpublishSong()
      setPublishState("publishable")
      toast.success(localized["song-unpublished"])
    } catch (e) {
      toast.error((e as Error).message)
    }
    setIsLoading(false)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onClose}
      style={{ minWidth: "20rem" }}
      aria-describedby={undefined}
    >
      <DialogTitle>
        <Localized name="publish-song" />
      </DialogTitle>
      <DialogContent>
        {publishState === "publishable" && (
          <>
            <div style={{ marginBottom: "1rem" }}>
              <Localized name="publish-notice" />
            </div>
            <Alert severity="warning">
              <Localized name="publish-rules" />
            </Alert>
          </>
        )}
        {publishState === "published" && cloudSongId !== null && (
          <>
            <SongLink href={getCloudSongUrl(cloudSongId)} target="_blank">
              <Localized name="published-notice" />
              <OpenInNewIcon color={theme.secondaryTextColor} size="1rem" />
            </SongLink>
            <LinkShare
              url={getCloudSongUrl(cloudSongId)}
              text={localized["share-my-song-text"]}
            />
            <Divider />
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          <Localized name="close" />
        </Button>
        {publishState === "publishable" && (
          <PrimaryButton onClick={onClickPublish} disabled={isLoading}>
            <Localized name="publish" />
          </PrimaryButton>
        )}
        {publishState === "published" && (
          <PrimaryButton onClick={onClickUnpublish} disabled={isLoading}>
            <Localized name="unpublish" />
          </PrimaryButton>
        )}
      </DialogActions>
    </Dialog>
  )
}

const SongLink = styled.a`
  display: flex;
  align-items: center;
  color: var(--color-text);
  text-decoration: none;
  margin-bottom: 1rem;

  &:hover {
    opacity: 0.8;
  }
`

const Divider = styled.div`
  margin: 1rem 0 0 0;
  height: 1px;
  background: var(--color-divider);
`

const getCloudSongUrl = (cloudSongId: string) =>
  `${window.location.origin}/songs/${cloudSongId}`
