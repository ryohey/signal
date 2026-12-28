import { useTheme } from "@emotion/react"
import { isRunningInElectron } from "@signal-app/core"
import { Menu } from "@signal-app/ui"
import type { FC } from "react"
import { useAuth } from "../../hooks/useAuth"
import { useRootView } from "../../hooks/useRootView"
import AccountIcon from "../../images/icons/account.svg"
import { Localized } from "../../localize/useLocalization"
import { AccountMenu } from "./AccountMenu"
import { IconStyle, Tab, TabTitle } from "./Tab"

export const UserButton: FC = () => {
  const { account } = useAuth()
  const { setOpenSignInDialog } = useRootView()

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
      <AccountMenu accountId={account.id} />
    </Menu>
  )
}
