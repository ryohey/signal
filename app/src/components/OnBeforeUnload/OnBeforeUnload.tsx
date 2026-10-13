import { useEffect, useEffectEvent } from "react"
import { isRunningInElectron } from "../../helpers/platform"
import { useSongCallback } from "../../hooks/useSongCallback"
import { useLocalization } from "../../localize/useLocalization"

export const OnBeforeUnload = () => {
  const isSaved = useSongCallback((song) => song.isSaved)
  const localized = useLocalization()

  const onBeforeUnload = useEffectEvent((e: BeforeUnloadEvent) => {
    if (!isSaved()) {
      const message = localized["confirm-close"]
      if (isRunningInElectron()) {
        // do not close the window immediately
        e.returnValue = false
        e.preventDefault()
        window.electronAPI
          .showMessageBox({
            type: "question",
            message,
            buttons: [localized["close"], localized["cancel"]],
          })
          .then((button) => {
            if (button === 0) {
              window.electronAPI.closeMainWindow()
            }
          })
      } else {
        e.returnValue = message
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
