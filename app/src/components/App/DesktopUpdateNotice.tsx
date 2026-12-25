import { useDialog } from "dialog-hooks"
import { type FC, useEffect, useEffectEvent } from "react"
import { isOlderVersion } from "../../helpers/isOlderVersion"
import { useAuth } from "../../hooks/useAuth"
import { useLocalization } from "../../localize/useLocalization"
import { getCloud } from "../../services/cloud"

const isUpdateRequired = async () => {
  const res = await getCloud().api.config.$get()
  const { desktop } = await res.json()
  return isOlderVersion(
    await window.electronAPI.getVersion(),
    desktop.minimumVersion,
  )
}

// Asks people who use the cloud to update the desktop app before the cloud
// stops working with their version
export const DesktopUpdateNotice: FC = () => {
  const { isLoggedIn } = useAuth()
  const dialog = useDialog()
  const localized = useLocalization()

  const onSignedIn = useEffectEvent(async () => {
    try {
      if (await isUpdateRequired()) {
        await dialog.show({
          title: localized["update-required"],
          message: localized["update-required-description"],
          actions: [{ title: localized["close"], key: "close" }],
        })
      }
    } catch (e) {
      // Without a connection the app works as before
      console.warn("Failed to check the supported version", e)
    }
  })

  useEffect(() => {
    if (isLoggedIn) {
      onSignedIn()
    }
  }, [isLoggedIn])

  return null
}
