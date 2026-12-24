import { isRunningInElectron } from "@signal-app/core"
import { useEffect, useEffectEvent } from "react"
import { shouldSkipUnloadPrompt } from "../../helpers/reloadPage"
import { useSongCallback } from "../../hooks/useSongCallback"
import { useLocalization } from "../../localize/useLocalization"

export const OnBeforeUnload = () => {
  const isSaved = useSongCallback((song) => song.isSaved)
  const localized = useLocalization()

  const onBeforeUnload = useEffectEvent((e: BeforeUnloadEvent) => {
    // Checked first so the flag is always consumed
    if (shouldSkipUnloadPrompt()) {
      return
    }
    if (!isSaved()) {
      if (isRunningInElectron()) {
        // do not close the window immediately
        e.returnValue = false
        e.preventDefault()
        window.electronAPI
          .showMessageBox({
            type: "question",
            message: localized["confirm-close-window"],
            buttons: [localized["close"], localized["cancel"]],
          })
          .then((button) => {
            if (button === 0) {
              window.electronAPI.closeMainWindow()
            }
          })
      } else {
        e.returnValue = localized["confirm-close"]
      }
    }
  })

  useEffect(() => {
    const listener = (e: BeforeUnloadEvent) => onBeforeUnload(e)
    window.addEventListener("beforeunload", listener)
    return () => {
      window.removeEventListener("beforeunload", listener)
    }
  }, [])
  return <></>
}
