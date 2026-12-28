import { DialogTitle } from "@radix-ui/react-dialog"
import { Button, Dialog, DialogActions, DialogContent } from "@signal-app/ui"
import type { FC } from "react"
import { useAuth } from "../../hooks/useAuth"
import { useRootView } from "../../hooks/useRootView"
import { Localized } from "../../localize/useLocalization"
import { ConnectedApps } from "./ConnectedApps"

const UserCard = () => {
  const { account } = useAuth()

  if (account === null) {
    return <></>
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
      <img
        style={{
          width: "3rem",
          height: "3rem",
          borderRadius: "1.5rem",
          border: "2px solid var(--color-divider)",
          boxSizing: "border-box",
        }}
        src={account.photoURL ?? undefined}
      />
      <p>{account.name}</p>
    </div>
  )
}

export const UserSettingsDialog: FC = () => {
  const {
    openUserSettingsDialog,
    setOpenUserSettingsDialog,
    setOpenDeleteAccountDialog,
  } = useRootView()
  const { account } = useAuth()

  const onClickCancel = () => {
    setOpenUserSettingsDialog(false)
  }

  const onClickDelete = async () => {
    setOpenUserSettingsDialog(false)
    setOpenDeleteAccountDialog(true)
  }

  const onClickProfile = () => {
    if (account !== null) {
      window.open(`https://signalmidi.app/users/${account.id}`)
    }
  }

  return (
    <Dialog
      open={openUserSettingsDialog}
      style={{ minWidth: "30rem" }}
      aria-describedby={undefined}
    >
      <DialogTitle>
        <Localized name="user-settings" />
      </DialogTitle>
      <DialogContent>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <UserCard />
          <Button onClick={onClickProfile}>
            <Localized name="profile" />
          </Button>
          {account !== null && <ConnectedApps />}
          <Button style={{ color: "var(--color-red)" }} onClick={onClickDelete}>
            <Localized name="delete-account" />
          </Button>
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClickCancel}>
          <Localized name="cancel" />
        </Button>
      </DialogActions>
    </Dialog>
  )
}
