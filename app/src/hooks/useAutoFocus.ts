import { useEffect, useRef } from "react"

// The editor on the screen, which handles the keyboard shortcuts
let focusedByDefault: HTMLElement | null = null

export function useAutoFocus<Element extends HTMLElement>(
  _ref?: React.RefObject<Element>,
) {
  const localRef = useRef<Element>(null)
  const ref = _ref ?? localRef

  useEffect(() => {
    const element = ref.current
    element?.focus()
    focusedByDefault = element
    return () => {
      if (focusedByDefault === element) {
        focusedByDefault = null
      }
    }
  }, [ref])

  return ref
}

/**
 * Keeps keyboard shortcuts working when nothing has the focus.
 *
 * When the focused element goes away, such as a field in a dialog or a menu
 * item, the browser moves the focus to the body. The shortcuts belong to the
 * editor, so it would miss every key until it is clicked. The first key gives
 * the focus back to the editor and is handled there.
 */
export function useKeyboardFocusFallback() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target !== document.body || focusedByDefault === null) {
        return
      }
      focusedByDefault.focus({ preventScroll: true })
      const isHandled = !focusedByDefault.dispatchEvent(
        new KeyboardEvent(e.type, e),
      )
      if (isHandled) {
        e.preventDefault()
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])
}
