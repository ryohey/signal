import { css } from "@emotion/react"
import { isRunningInElectron } from "@signal-app/core"
import { Tooltip } from "@signal-app/ui"
import DownloadIcon from "mdi-react/DownloadIcon"
import { useEffect, useState, useSyncExternalStore } from "react"
import {
  getUpdate,
  recordBuild,
  subscribe,
  type UpdateNotice,
} from "../../helpers/webUpdate"
import { useApplyUpdate } from "../../hooks/useApplyUpdate"
import {
  useCurrentLanguage,
  useLocalization,
} from "../../localize/useLocalization"
import { Toast } from "../ui/Toast"

export function useChangelogUrl() {
  const lang = useCurrentLanguage()
  const prefix = lang === "en" || lang === "sk" ? "" : "/" + lang.toLowerCase()
  const channel = isRunningInElectron() ? "desktop" : "web"
  return `https://signalmidi.app${prefix}/changelog/${channel}`
}

const buttonStyle = css`
  display:flex;
  align-items:center;
  gap:0.375rem;
  min-width:2.25rem;
  min-height:2.25rem;
  justify-content:center;
  padding:0 0.5rem;
  border:0;
  border-radius:0.5rem;
  color:var(--color-text-secondary);
  background:transparent;
  font-size:0.78rem;
  cursor:pointer;
  &:hover {background:var(--color-highlight);}
  &:disabled {opacity:0.6;cursor:default;}
  svg {color:var(--color-theme);}
  @media(max-width: 1100px), (max-height:479px) {
    span {display:none;}
  }
`

export function UpdateButton() {
  const update = useSyncExternalStore(subscribe, getUpdate)
  const { apply, disabled } = useApplyUpdate()
  const t = useLocalization()
  if (!update) {
    return null
  }
  return (
    <Tooltip title={t["reload-update"]} side="top">
      <button
        type="button"
        css={buttonStyle}
        disabled={disabled}
        aria-label={t["reload-update"]}
        onClick={apply}
      >
        <span>{t["update-available"]}</span>
        <DownloadIcon size={19} />
      </button>
    </Tooltip>
  )
}

export function UpdateToast() {
  const [notice, setNotice] = useState<UpdateNotice>(null)
  const url = useChangelogUrl()
  const t = useLocalization()
  useEffect(() => {
    const builtAt = Number(process.env["SIGNAL_BUILD_TIME"])
    const count = Number(process.env["SIGNAL_CHANGELOG_COUNT"])
    if (!builtAt || isRunningInElectron()) {
      return
    }
    try {
      const update = recordBuild(builtAt, count, window.localStorage)
      if (update) {
        setNotice(update)
      }
    } catch {
      /* storage disabled */
    }
  }, [])
  return notice ? (
    <Toast
      severity="success"
      message={t["app-updated"]}
      onExited={() => setNotice(null)}
      action={
        notice === "with-notes" && (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              marginLeft: "0.75rem",
              color: "inherit",
              whiteSpace: "nowrap",
            }}
          >
            {t["see-changes"]} ↗
          </a>
        )
      }
    />
  ) : null
}
