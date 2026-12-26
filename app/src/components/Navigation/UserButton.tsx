import { useTheme } from "@emotion/react"
import { isRunningInElectron } from "@signal-app/core"
import { Menu, MenuItem } from "@signal-app/ui"
import { type FC, useRef, useState } from "react"
import { useAuth } from "../../hooks/useAuth"
import { useRootView } from "../../hooks/useRootView"
import AccountIcon from "../../images/icons/account.svg"
import { Localized } from "../../localize/useLocalization"
import { IconStyle, Tab, TabTitle } from "./Navigation"

export const UserButton: FC = () => {
  const { account, signOut } = useAuth()
  const { setOpenSignInDialog, setOpenUserSettingsDialog } = useRootView()

  const [open, setOpen] = useState(false)

  const onClickSignIn = () => {
    if (isRunningInElectron()) {
      window.electronAPI.openAuthWindow()
    } else {
      setOpenSignInDialog(true)
    }
    setOpen(false)
  }

  const onClickSignOut = async () => {
    await signOut()
    setOpen(false)
  }

  const onClickProfile = () => {
    if (account !== null) {
      window.open(`https://signalmidi.app/users/${account.id}`)
    }
    setOpen(false)
  }

  const onClickUserSettings = () => {
    setOpenUserSettingsDialog(true)
  }

  const theme = useTheme()
  const ref = useRef<HTMLDivElement>(null)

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
      open={open}
      onOpenChange={setOpen}
      trigger={
        <Tab ref={ref}>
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
      <MenuItem onClick={onClickProfile}>
        <Localized name="profile" />
      </MenuItem>

      <MenuItem onClick={onClickUserSettings}>
        <Localized name="user-settings" />
      </MenuItem>

      <MenuItem onClick={onClickSignOut}>
        <Localized name="sign-out" />
      </MenuItem>
    </Menu>
  )
}
