import { css } from "@emotion/react"
import type { TimeUnit } from "@signal-app/ruler-editor"
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  PrimaryButton,
  Select,
  TextField,
} from "@signal-app/ui"
import { type FC, useEffect, useState } from "react"
import { Localized, useLocalization } from "../../../localize/useLocalization"

export interface InsertTimeDialogProps {
  open: boolean
  onClose: () => void
  onClickOK: (amount: number, unit: TimeUnit) => void
}

const MAX_AMOUNT = 999

const contentStyle = css`
  display: flex;
  align-items: stretch;
  gap: 0.5rem;
`

const amountStyle = css`
  width: 5em;
`

// Wide enough to keep the label clear of the arrow
const unitStyle = css`
  flex-grow: 1;
  min-width: 7em;
`

export const InsertTimeDialog: FC<InsertTimeDialogProps> = ({
  open,
  onClose,
  onClickOK,
}) => {
  const localized = useLocalization()
  const [input, setInput] = useState("1")
  const [unit, setUnit] = useState<TimeUnit>("measure")

  // reset on open
  useEffect(() => {
    if (open) {
      setInput("1")
      setUnit("measure")
    }
  }, [open])

  const amount = Number(input)
  const isValid =
    Number.isInteger(amount) && amount >= 1 && amount <= MAX_AMOUNT

  const submit = () => {
    if (isValid) {
      onClickOK(amount, unit)
      onClose()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose} aria-describedby={undefined}>
      <DialogTitle>
        <Localized name="insert-time" />
      </DialogTitle>
      <DialogContent>
        <div css={contentStyle}>
          <TextField
            css={amountStyle}
            type="number"
            min={1}
            max={MAX_AMOUNT}
            value={input}
            autoFocus={true}
            aria-label={localized["insert-time-length"]}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault()
                submit()
              }
            }}
          />
          <Select
            css={unitStyle}
            value={unit}
            onChange={(e) => setUnit(e.target.value as TimeUnit)}
          >
            <option value="measure">{localized["unit-measures"]}</option>
            <option value="beat">{localized["unit-beats"]}</option>
          </Select>
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          <Localized name="cancel" />
        </Button>
        <PrimaryButton onClick={submit} disabled={!isValid}>
          <Localized name="ok" />
        </PrimaryButton>
      </DialogActions>
    </Dialog>
  )
}
