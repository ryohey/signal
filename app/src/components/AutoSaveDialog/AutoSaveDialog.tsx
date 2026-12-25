import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogDescription,
  DialogTitle,
  PrimaryButton,
} from "@signal-app/ui"
import { useAutoSave } from "../../hooks/useAutoSave"
import { Localized } from "../../localize/useLocalization"

export interface AutoSaveDialogProps {
  open: boolean
  onClose: () => void
}

export const AutoSaveDialog: React.FC<AutoSaveDialogProps> = ({
  open,
  onClose,
}) => {
  const { restoreAutoSave, onUserExplicitAction, getLastSaveTime } =
    useAutoSave()
  const lastSaveTime = getLastSaveTime()

  const handleRestore = () => {
    restoreAutoSave()
    onClose()
  }

  const handleDiscard = () => {
    onUserExplicitAction()
    onClose()
  }

  const formatTime = (date: Date) => {
    return date.toLocaleString()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogTitle>
        <Localized name="auto-save-dialog-title" />
      </DialogTitle>
      <DialogContent>
        <DialogDescription>
          <Localized name="auto-save-dialog-description" />
        </DialogDescription>
        {lastSaveTime && (
          <p>
            <Localized name="auto-save-dialog-last-save-time" />{" "}
            <span>{formatTime(lastSaveTime)}</span>
          </p>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={handleDiscard}>
          <Localized name="auto-save-dialog-delete" />
        </Button>
        <PrimaryButton onClick={handleRestore}>
          <Localized name="auto-save-dialog-restore" />
        </PrimaryButton>
      </DialogActions>
    </Dialog>
  )
}
