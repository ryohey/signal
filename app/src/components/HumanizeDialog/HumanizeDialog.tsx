import type { HumanizeRange } from "@signal-app/core"
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogDescription,
  DialogTitle,
  Label,
  PrimaryButton,
  TextField,
} from "@signal-app/ui"
import { atom, useAtom } from "jotai"
import { type FC, type ReactNode, useId, useState } from "react"
import { useSongSelector } from "../../hooks/useSongSelector"
import { Localized } from "../../localize/useLocalization"

const RangeField: FC<{
  label: ReactNode
  value: string
  onChange: (value: string) => void
  onEnter: () => void
  autoFocus?: boolean
}> = ({ label, value, onChange, onEnter, autoFocus = false }) => {
  const id = useId()
  return (
    <>
      <Label htmlFor={id}>{label}</Label>
      <span aria-hidden="true">±</span>
      <TextField
        id={id}
        type="number"
        min={0}
        placeholder="0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            onEnter()
          }
        }}
        autoFocus={autoFocus}
        style={{ minWidth: 0 }}
      />
    </>
  )
}

// An empty field counts as 0
const parseAmount = (input: string) => {
  const value = Math.round(Number(input))
  return Number.isFinite(value) ? Math.max(0, value) : 0
}

const defaultRange = (timebase: number): HumanizeRange => {
  const tick = Math.max(1, Math.round(timebase / 48)) // 10 at 480
  return { tick, velocity: 10, duration: tick }
}

// Finding the right amount takes undoing and trying again, so the dialog opens
// with the values that were used last.
const lastRangeAtom = atom<HumanizeRange | null>(null)

interface HumanizeFormProps {
  onClickOK: (range: HumanizeRange) => void
  onClose: () => void
}

const HumanizeForm: FC<HumanizeFormProps> = ({ onClickOK, onClose }) => {
  const timebase = useSongSelector((song) => song.timebase)
  const [lastRange, setLastRange] = useAtom(lastRangeAtom)
  const initialRange = lastRange ?? defaultRange(timebase)
  const [tick, setTick] = useState(String(initialRange.tick))
  const [velocity, setVelocity] = useState(String(initialRange.velocity))
  const [duration, setDuration] = useState(String(initialRange.duration))

  const _onClickOK = () => {
    const range = {
      tick: parseAmount(tick),
      velocity: parseAmount(velocity),
      duration: parseAmount(duration),
    }
    setLastRange(range)
    onClickOK(range)
  }

  return (
    <>
      <DialogContent>
        <DialogDescription
          style={{ color: "var(--color-text-secondary)", fontSize: "0.8rem" }}
        >
          <Localized name="humanize-description" />
        </DialogDescription>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto 6rem",
            alignItems: "center",
            gap: "0.75rem 0.5rem",
            marginTop: "1.5rem",
          }}
        >
          <RangeField
            label={<Localized name="humanize-timing" />}
            value={tick}
            onChange={setTick}
            onEnter={_onClickOK}
            autoFocus={true}
          />
          <RangeField
            label={<Localized name="velocity" />}
            value={velocity}
            onChange={setVelocity}
            onEnter={_onClickOK}
          />
          <RangeField
            label={<Localized name="humanize-duration" />}
            value={duration}
            onChange={setDuration}
            onEnter={_onClickOK}
          />
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          <Localized name="cancel" />
        </Button>
        <PrimaryButton onClick={_onClickOK}>
          <Localized name="ok" />
        </PrimaryButton>
      </DialogActions>
    </>
  )
}

export interface HumanizeDialogProps extends HumanizeFormProps {
  open: boolean
}

export const HumanizeDialog: FC<HumanizeDialogProps> = ({
  open,
  onClickOK,
  onClose,
}) => (
  <Dialog open={open} onOpenChange={onClose} style={{ width: "22rem" }}>
    <DialogTitle>
      <Localized name="humanize" />
    </DialogTitle>
    {/* mounted while the dialog is open, so it starts over every time */}
    <HumanizeForm onClickOK={onClickOK} onClose={onClose} />
  </Dialog>
)
