import { cleanup, fireEvent, render } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { useAutoFocus, useKeyboardFocusFallback } from "./useAutoFocus"

const onKeyDown = vi.fn((e: React.KeyboardEvent) => e.preventDefault())

const Editor = () => {
  const ref = useAutoFocus<HTMLDivElement>()
  useKeyboardFocusFallback()
  return (
    <div
      ref={ref}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: stands in for an editor
      tabIndex={0}
      onKeyDown={onKeyDown}
      data-testid="editor"
    >
      <input />
    </div>
  )
}

describe("useKeyboardFocusFallback", () => {
  afterEach(() => {
    cleanup()
    onKeyDown.mockClear()
  })

  it("passes a key to the editor when nothing has the focus", () => {
    const { getByTestId } = render(<Editor />)
    ;(document.activeElement as HTMLElement).blur()

    const isNotPrevented = fireEvent.keyDown(document.body, {
      code: "KeyZ",
      ctrlKey: true,
    })

    expect(onKeyDown).toHaveBeenCalledTimes(1)
    expect(onKeyDown.mock.calls[0][0]).toMatchObject({
      code: "KeyZ",
      ctrlKey: true,
    })
    expect(isNotPrevented).toBe(false)
    expect(document.activeElement).toBe(getByTestId("editor"))
  })

  it("leaves a key alone when something has the focus", () => {
    const { container } = render(<Editor />)
    fireEvent.keyDown(container.querySelector("input") as HTMLElement)
    expect(onKeyDown).toHaveBeenCalledTimes(1)
  })
})
