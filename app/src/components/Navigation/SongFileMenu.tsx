import { MenuDivider, MenuItem } from "@signal-app/ui"
import CloudOutlined from "mdi-react/CloudOutlineIcon"
import type { FC } from "react"
import { hasFSAccess } from "../../actions/file"
import { useAuth } from "../../hooks/useAuth"
import { useRootView } from "../../hooks/useRootView"
import { Localized } from "../../localize/useLocalization"
import { CloudFileMenu } from "./CloudFileMenu"
import { FileMenu } from "./FileMenu"
import { LegacyFileMenu } from "./LegacyFileMenu"

export const SongFileMenu: FC = () => {
  const { isLoggedIn } = useAuth()
  const { setOpenSignInDialog } = useRootView()

  return (
    <>
      {!isLoggedIn && hasFSAccess && <FileMenu />}

      {!isLoggedIn && !hasFSAccess && <LegacyFileMenu />}

      {isLoggedIn && <CloudFileMenu />}

      {!isLoggedIn && (
        <>
          <MenuDivider />
          <MenuItem
            onClick={() => {
              setOpenSignInDialog(true)
            }}
          >
            <CloudOutlined style={{ marginRight: "0.5em" }} />
            <Localized name="please-sign-up" />
          </MenuItem>
        </>
      )}
    </>
  )
}
