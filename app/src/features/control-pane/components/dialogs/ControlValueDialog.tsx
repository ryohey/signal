import styled from "@emotion/styled"
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@signal-app/ui"
import { type FC, type ReactNode, useEffect, useState } from "react"
import { StyledNumberInput } from "../../../../components/ui/StyledNumberInput"
import { Localized } from "../../../../localize/useLocalization"

const Column = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`

const RangeLabel = styled.div`
  font-size: 0.8rem;
  color: var(--color-text-secondary);
`

export interface ControlValueDialogProps {
  open: boolean
  title: ReactNode
  value: number
  minValue: number
  maxValue: number
  onClickOK: (value: number) => void
  onClose: () => void
}

export const ControlValueDialog: FC<ControlValueDialogProps> = ({
  open,
  title,
  value: initialValue,
  minValue,
  maxValue,
  onClickOK,
  onClose,
}) => {
  "use memo"
  const [value, setValue] = useState(initialValue)

  // reset only when the dialog opens
  useEffect(() => {
    if (open) {
      setValue(initialValue)
    }
  }, [open])

  const _onClickOK = () => {
    onClickOK(value)
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose} style={{ minWidth: "20rem" }}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Column>
          <StyledNumberInput
            value={value}
            onChange={setValue}
            style={{ flexGrow: 1 }}
            onEnter={_onClickOK}
            allowNegative={minValue < 0}
          />
          <RangeLabel>
            {minValue} – {maxValue}
          </RangeLabel>
        </Column>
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
