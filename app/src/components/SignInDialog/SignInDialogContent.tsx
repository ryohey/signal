import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@signal-app/ui"
import type { FC } from "react"
import {
  SignInButtons,
  type SignInButtonsProps,
} from "../../auth/SignInButtons"
import { Localized } from "../../localize/useLocalization"

export interface SignInDialogContentProps {
  open: boolean
  onClose: () => void
  onClickProvider: SignInButtonsProps["onClick"]
}

export const SignInDialogContent: FC<SignInDialogContentProps> = ({
  open,
  onClose,
  onClickProvider,
}) => {
  return (
    <Dialog open={open} onOpenChange={onClose} style={{ minWidth: "20rem" }}>
      <DialogTitle>
        <Localized name="sign-in" />
        <span
          style={{
            border: "1px solid currentColor",
            fontSize: "0.8rem",
            padding: "0.1rem 0.4rem",
            marginLeft: "1em",
            color: "var(--color-text-secondary)",
          }}
        >
          Beta
        </span>
      </DialogTitle>
      <DialogContent>
        <Alert severity="info">
          <Localized name="cloud-beta-warning" />
        </Alert>
        <DialogDescription style={{ margin: "1rem 0 2rem 0", lineHeight: 1.5 }}>
          <Localized name="cloud-description" />
        </DialogDescription>
        <SignInButtons onClick={onClickProvider} />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          <Localized name="close" />
        </Button>
      </DialogActions>
    </Dialog>
  )
}
