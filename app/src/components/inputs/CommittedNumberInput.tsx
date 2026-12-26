import { clamp } from "lodash-es"
import { type FC, useRef, useState } from "react"
import { NumericFormat } from "react-number-format"

export interface CommittedNumberInputProps {
  value: number
  min: number
  max: number
  id?: string
  onCommit: (value: number) => void
  className?: string
}

/**
 * A number field that reports the number once, on Enter or when the focus
 * leaves, and not the unfinished ones while typing. Escape discards the input.
 */
export const CommittedNumberInput: FC<CommittedNumberInputProps> = ({
  value,
  min,
  max,
  id,
  onCommit,
  className,
}) => {
  // null while nothing is typed, undefined while the field is empty
  const [draft, setDraft] = useState<number | undefined | null>(null)
  const isCancelled = useRef(false)

  const onBlur = () => {
    if (!isCancelled.current && typeof draft === "number" && draft !== value) {
      onCommit(clamp(draft, min, max))
    }
    setDraft(null)
  }

  return (
    <NumericFormat
      // @ts-expect-error - React 19 type compatibility issue with react-number-format
      value={draft === null ? value : (draft ?? "")}
      onValueChange={({ floatValue }, { source }) => {
        // It also notifies when the value prop changes, which is no input
        if (source === "event") {
          isCancelled.current = false
          setDraft(floatValue)
        }
      }}
      onBlur={onBlur}
      onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
          e.currentTarget.blur()
        }
        if (e.key === "Escape") {
          isCancelled.current = true
          e.currentTarget.blur()
        }
      }}
      allowNegative={false}
      className={className}
      id={id}
    />
  )
}
