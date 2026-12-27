import { css } from "@emotion/react"
import { songFromMidi, songToMidi } from "@signal-app/core"
import {
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@signal-app/ui"
import { usePrompt, useToast } from "dialog-hooks"
import { useEffect, useState } from "react"
import { useSetSong } from "../../../actions"
import { useAutoSave } from "../../../hooks/useAutoSave"
import { useRootView } from "../../../hooks/useRootView"
import { useSongCallback } from "../../../hooks/useSongCallback"
import { useSongSelector } from "../../../hooks/useSongSelector"
import { useLocalization } from "../../../localize/useLocalization"
import {
  getVersionMidi,
  listVersions,
  renameVersion,
  saveVersion,
  type Version,
} from "../cloudSongs"
import { useCloudFile } from "../hooks/useCloudFile"

const rowStyle = css`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--color-background-secondary);

  > div {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  small {
    display: block;
    opacity: 0.75;
    margin-top: 0.25rem;
  }
`

export function VersionHistoryDialog() {
  const { openVersionHistory, setOpenVersionHistory } = useRootView()
  const id = useSongSelector((song) => song.cloudSongId)
  if (!openVersionHistory || !id) {
    return null
  }
  return <History key={id} id={id} close={() => setOpenVersionHistory(false)} />
}

function History({ id, close }: { id: string; close: () => void }) {
  const t = useLocalization()
  const prompt = usePrompt()
  const toast = useToast()
  const setSong = useSetSong()
  const currentSong = useSongCallback((song) => song)
  const { onUserExplicitAction } = useAutoSave()
  const { saveIfNeeded } = useCloudFile()
  const [versions, setVersions] = useState<Version[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  useEffect(() => {
    let active = true
    listVersions(id)
      .then((items) => {
        if (active) {
          setVersions(items)
        }
      })
      .catch((e) => {
        if (active) {
          setError(e.message)
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })
    return () => {
      active = false
    }
  }, [id])

  async function run(action: () => Promise<void>) {
    setBusy(true)
    try {
      await action()
    } catch (e) {
      toast.error((e as Error).message)
    }
    setBusy(false)
  }

  const nameVersion = (version?: Version) =>
    run(async () => {
      const input = await prompt.show({
        title: t[version ? "name-version" : "name-current-version"],
        initialText: version ? (version.label ?? "") : "",
      })
      const label = (input ?? "").trim()
      if (!label) {
        return
      }
      if (version) {
        await renameVersion(id, version.id, label)
      } else {
        const song = currentSong()
        if (song.cloudSongId !== id) {
          return
        }
        await saveVersion(id, song.name, songToMidi(song), label)
      }
      setVersions(await listVersions(id))
      setError("")
    })

  const open = (version: Version) =>
    run(async () => {
      const current = currentSong()
      const song = songFromMidi(await getVersionMidi(id, version.id))
      if (
        currentSong() !== current ||
        !(await saveIfNeeded()) ||
        currentSong() !== current
      ) {
        return
      }
      song.cloudSongId = id
      song.name = version.name
      onUserExplicitAction()
      setSong(song)
      song.isSaved = false
      close()
    })

  return (
    <Dialog
      open
      onOpenChange={(value) => {
        if (!value && !busy) {
          close()
        }
      }}
      style={{ width: "min(36rem, 94vw)" }}
      aria-describedby={undefined}
    >
      <DialogTitle>{t["version-history"]}</DialogTitle>
      <DialogContent>
        <Button disabled={busy || loading} onClick={() => nameVersion()}>
          {t["name-current-version"]}
        </Button>
        <p>{t["version-hint"]}</p>
        <div
          style={{ maxHeight: "50vh", overflowY: "auto" }}
          aria-busy={loading || busy}
        >
          {loading ? (
            <CircularProgress />
          ) : (
            error ||
            (versions.length === 0
              ? t["no-files"]
              : versions.map((v) => (
                  <div css={rowStyle} key={v.id}>
                    <div>
                      <strong>{v.label ?? v.name}</strong>
                      <small>
                        {new Date(v.createdAt).toLocaleString()} ·{" "}
                        {v.kind === "auto"
                          ? t["version-auto"]
                          : v.kind === "manual"
                            ? t["version-manual"]
                            : v.name}
                      </small>
                    </div>
                    <Button disabled={busy} onClick={() => nameVersion(v)}>
                      {v.label ? t.rename : t["name-version"]}
                    </Button>
                    <Button disabled={busy} onClick={() => open(v)}>
                      {t["open-song"]}
                    </Button>
                  </div>
                )))
          )}
        </div>
      </DialogContent>
      <DialogActions>
        <Button disabled={busy} onClick={close}>
          {t.close}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
