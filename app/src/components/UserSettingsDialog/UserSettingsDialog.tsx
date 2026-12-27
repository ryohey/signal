import styled from "@emotion/styled"
import { DialogTitle } from "@radix-ui/react-dialog"
import { Button, Dialog, DialogActions, DialogContent } from "@signal-app/ui"
import type { FC } from "react"
import { useAuth } from "../../hooks/useAuth"
import { useRootView } from "../../hooks/useRootView"
import { Localized } from "../../localize/useLocalization"

const UserIcon = styled.img`
  width: 3rem;
  height: 3rem;
  border-radius: 1.5rem;
  border: 2px solid var(--color-divider);
  box-sizing: border-box;
`

const UserCard = () => {
  const { account } = useAuth()

  if (account === null) {
    return <></>
  }

  return (
    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
      <UserIcon src={account.photoURL ?? undefined} />
      <p>{account.name}</p>
    </div>
  )
}

const DeleteButton = styled(Button)`
  color: var(--color-red);
`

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
          <DeleteButton onClick={onClickDelete}>
            <Localized name="delete-account" />
          </DeleteButton>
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
