import type { FC, PropsWithChildren } from "react"
import { CircularProgress } from "../CircularProgress"
import { Dialog, DialogContent, DialogTitle } from "./Dialog"

// The message is the dialog's title for screen readers

export type LoadingDialog = PropsWithChildren<{
  open: boolean
}>

export const LoadingDialog: FC<LoadingDialog> = ({ open, children }) => {
  return (
    <Dialog
      open={open}
      style={{ minWidth: "20rem" }}
      aria-describedby={undefined}
    >
      <DialogContent style={{ display: "flex", marginBottom: "0" }}>
        <CircularProgress />
        <DialogTitle
          style={{
            margin: "0 0 0 1rem",
            fontWeight: "normal",
            display: "flex",
            alignItems: "center",
            fontSize: "0.8rem",
          }}
        >
          {children}
        </DialogTitle>
      </DialogContent>
    </Dialog>
  )
}
