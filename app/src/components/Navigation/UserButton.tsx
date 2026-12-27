import { useTheme } from "@emotion/react"
import { isRunningInElectron } from "@signal-app/core"
import { Menu, MenuItem } from "@signal-app/ui"
import type { FC } from "react"
import { useAuth } from "../../hooks/useAuth"
import { useRootView } from "../../hooks/useRootView"
import AccountIcon from "../../images/icons/account.svg"
import { Localized } from "../../localize/useLocalization"
import { IconStyle, Tab, TabTitle } from "./Tab"

export const UserButton: FC = () => {
  const { account, signOut } = useAuth()
  const { setOpenSignInDialog, setOpenUserSettingsDialog } = useRootView()

  const onClickSignIn = () => {
    if (isRunningInElectron()) {
      window.electronAPI.openAuthWindow()
    } else {
      setOpenSignInDialog(true)
    }
  }

  const theme = useTheme()

  if (account === null) {
    return (
      <Tab onClick={onClickSignIn}>
        <AccountIcon style={IconStyle} viewBox="0 0 128 128" />
        <TabTitle>
          <Localized name="sign-in" />
        </TabTitle>
      </Tab>
    )
  }

  return (
    <Menu
      trigger={
        <Tab>
          <img
            style={{
              ...IconStyle,
              borderRadius: "0.65rem",
              border: `1px solid ${theme.dividerColor}`,
            }}
            src={account.photoURL ?? undefined}
          />
          <TabTitle>{account.name}</TabTitle>
        </Tab>
      }
    >
      <MenuItem
        onClick={() =>
          window.open(`https://signalmidi.app/users/${account.id}`)
        }
      >
        <Localized name="profile" />
      </MenuItem>

      <MenuItem onClick={() => setOpenUserSettingsDialog(true)}>
        <Localized name="user-settings" />
      </MenuItem>

      <MenuItem onClick={() => signOut()}>
        <Localized name="sign-out" />
      </MenuItem>
    </Menu>
  )
}
