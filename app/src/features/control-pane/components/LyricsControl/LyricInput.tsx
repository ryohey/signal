import styled from "@emotion/styled"
import { type FC, useEffect, useRef } from "react"
import { useLocalization } from "../../../../localize/useLocalization"

const MIN_WIDTH = 120

const TextArea = styled.textarea`
  position: absolute;
  top: 0;
  height: 100%;
  box-sizing: border-box;
  margin: 0;
  padding: 0.25rem 0.125rem 0 0.25rem;
  border: 1px solid var(--color-theme);
  border-radius: 0;
  outline: none;
  resize: none;
  font-family: inherit;
  font-size: 0.8125rem;
  line-height: 1.35;
  color: var(--color-text);
  background: var(--color-background-secondary);
  overflow-wrap: anywhere;
`

export interface LyricInputProps {
  initialText: string
  x: number
  width: number
  onCommit: (text: string) => void
  // Opens the input `delta` places further. Returns false if there is none.
  onMove: (delta: number) => boolean
  onClose: () => void
}

export const LyricInput: FC<LyricInputProps> = ({
  initialText,
  x,
  width,
  onCommit,
  onMove,
  onClose,
}) => {
  const ref = useRef<HTMLTextAreaElement>(null)
  const isCanceledRef = useRef(false)
  const { lyrics } = useLocalization()

  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
    ref.current?.select()
  }, [])

  // Leaving the field commits and closes it
  const leave = (field: HTMLTextAreaElement) =>
    field.closest<HTMLElement>("[data-pane]")?.focus()

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    e.stopPropagation()

    // These keys belong to the input method while it converts a text. Safari
    // has ended the composition already when it sends the key, but with 229.
    if (e.nativeEvent.isComposing || e.keyCode === 229) {
      return
    }

    switch (e.key) {
      case "Tab":
        e.preventDefault()
        onCommit(e.currentTarget.value)
        if (!onMove(e.shiftKey ? -1 : 1)) {
          leave(e.currentTarget)
        }
        break
      case "Enter":
        // with Shift, it starts a new line
        if (!e.shiftKey) {
          e.preventDefault()
          leave(e.currentTarget)
        }
        break
      case "Escape":
        isCanceledRef.current = true
        leave(e.currentTarget)
        break
    }
  }

  return (
    <TextArea
      ref={ref}
      aria-label={lyrics}
      defaultValue={initialText}
      style={{ left: x, width: Math.max(width, MIN_WIDTH) }}
      onKeyDown={onKeyDown}
      onBlur={(e) => {
        if (!isCanceledRef.current) {
          onCommit(e.currentTarget.value)
        }
        onClose()
      }}
    />
  )
}
