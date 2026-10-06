import styled from "@emotion/styled"
import type { EventInputProp } from "@signal-app/event-list-editor"
import { type FC, useState } from "react"

type EventListInputProps = EventInputProp & {
  type: "number" | "text"
  onChange: (value: string) => void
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
}) => {
  "use memo"
  const [isFocus, setFocus] = useState(false)
  const [inputValue, setInputValue] = useState("")

  const sendChange = () => {
    onChange(inputValue)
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
      elm?.focus()
      elm?.select()
      e.preventDefault()
    }

    if (e.key === "Escape") {
      // TODO: Reset inputValue to value
      e.currentTarget.blur()
    }

    if (e.key === "Enter" || e.key === "Tab") {
      sendChange()
    }
  }

  return (
    <StyledInput
      type={type}
      value={isFocus ? inputValue : value}
      onFocus={() => {
        setFocus(true)
        setInputValue(value)
      }}
      onBlur={() => {
        setFocus(false)
        sendChange()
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
