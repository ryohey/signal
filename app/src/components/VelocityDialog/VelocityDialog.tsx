import type { BatchUpdateOperation } from "@signal-app/core"
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  RadioButton,
} from "@signal-app/ui"
import { type FC, useEffect, useEffectEvent, useState } from "react"
import { Localized } from "../../localize/useLocalization"
import { StyledNumberInput } from "../ui/StyledNumberInput"

export interface VelocityDialogProps {
  open: boolean
  value: number
  onClickOK: (
    value: number,
    operationType: BatchUpdateOperation["type"],
  ) => void
  onClose: () => void
}

export const VelocityDialog: FC<VelocityDialogProps> = ({
  open,
  value: initialValue,
  onClickOK,
  onClose,
}) => {
  const [operationType, setOperationType] =
    useState<BatchUpdateOperation["type"]>("set")
  const [value, setValue] = useState(initialValue)

  const onOpen = useEffectEvent(() => setValue(initialValue))

  useEffect(() => {
    if (open) {
      onOpen()
    }
  }, [open])

  const _onClickOK = () => {
    onClickOK(value, operationType)
    onClose()
  }

  return (
    <Dialog
      open={open}
      style={{ minWidth: "20rem" }}
      aria-describedby={undefined}
    >
      <DialogTitle>
        <Localized name="velocity" />
      </DialogTitle>
      <DialogContent>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <StyledNumberInput
            value={value}
            onChange={setValue}
            style={{ flexGrow: 1 }}
            onEnter={_onClickOK}
            allowNegative={operationType === "add"}
          />
          <div style={{ display: "flex", gap: "2rem" }}>
            <RadioButton
              label={<Localized name="operation-set" />}
              isSelected={operationType === "set"}
              onClick={() => setOperationType("set")}
            />
            <RadioButton
              label={<Localized name="operation-add" />}
              isSelected={operationType === "add"}
              onClick={() => setOperationType("add")}
            />
            <RadioButton
              label={<Localized name="operation-multiply" />}
              isSelected={operationType === "multiply"}
              onClick={() => setOperationType("multiply")}
            />
          </div>
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          <Localized name="cancel" />
        </Button>
        <Button onClick={_onClickOK}>
          <Localized name="ok" />
        </Button>
      </DialogActions>
    </Dialog>
  )
}
