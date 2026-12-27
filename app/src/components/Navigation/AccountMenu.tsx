import { MenuItem } from "@signal-app/ui"
import type { FC } from "react"
import { useAuth } from "../../hooks/useAuth"
import { useRootView } from "../../hooks/useRootView"
import { Localized } from "../../localize/useLocalization"

export const AccountMenu: FC<{ accountId: string }> = ({ accountId }) => {
  const { signOut } = useAuth()
  const { setOpenUserSettingsDialog } = useRootView()

  return (
    <>
      <MenuItem
        onClick={() => window.open(`https://signalmidi.app/users/${accountId}`)}
      >
        <Localized name="profile" />
      </MenuItem>

      <MenuItem onClick={() => setOpenUserSettingsDialog(true)}>
        <Localized name="user-settings" />
      </MenuItem>

      <MenuItem onClick={() => signOut()}>
        <Localized name="sign-out" />
      </MenuItem>
    </>
  )
}
