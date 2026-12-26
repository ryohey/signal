import styled from "@emotion/styled"
import type { EventInputProp } from "@signal-app/event-list-editor"
import { type FC, useEffect, useRef, useState } from "react"

type EventListInputProps = EventInputProp & {
  type: "number" | "text"
  onChange: (value: string) => void
  autoFocus?: boolean
  onAutoFocus?: (() => void) | undefined
}

export const StyledInput = styled.input`
  width: 100%;
  display: block;
  background: transparent;
  border: none;
  color: inherit;
  -webkit-appearance: none;
  font-size: inherit;
  font-family: var(--font-mono);
  outline: none;

  /* Hide spin button on Firefox */
  -moz-appearance: textfield;

  &::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
`

export const EventListInput: FC<EventListInputProps> = ({
  value,
  type,
  onChange,
  autoFocus = false,
  onAutoFocus,
}) => {
  const ref = useRef<HTMLInputElement>(null)
  const [isFocus, setFocus] = useState(false)
  const [inputValue, setInputValue] = useState("")
  const isCancelled = useRef(false)

  useEffect(() => {
    if (autoFocus) {
      ref.current?.focus()
      ref.current?.select()
      onAutoFocus?.()
    }
  }, [autoFocus, onAutoFocus])

  const sendChange = () => {
    if (inputValue !== value) {
      onChange(inputValue)
    }
  }

  const onKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === "Enter") {
      const inputs = Array.from(
        e.currentTarget?.parentElement?.parentElement?.parentElement?.querySelectorAll(
          "input",
        ) ?? [],
      ).filter((e) => !e.disabled)
      const index = inputs.indexOf(e.currentTarget)
      const elm = inputs[index + 1]
      if (elm !== undefined) {
        // leaving this input sends the change
        elm.focus()
        elm.select()
      } else {
        sendChange()
      }
      e.preventDefault()
    }

    if (e.key === "Escape") {
      isCancelled.current = true
      e.currentTarget.blur()
    }
  }

  return (
    <StyledInput
      ref={ref}
      type={type}
      value={isFocus ? inputValue : value}
      onFocus={() => {
        isCancelled.current = false
        setFocus(true)
        setInputValue(value)
      }}
      onBlur={() => {
        setFocus(false)
        if (!isCancelled.current) {
          sendChange()
        }
      }}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
        if (isFocus) {
          setInputValue(e.target.value)
        }
      }}
      disabled={value === null}
      onKeyDown={onKeyDown}
    />
  )
}
