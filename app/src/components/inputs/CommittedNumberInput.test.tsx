import { cleanup, fireEvent, render } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { CommittedNumberInput } from "./CommittedNumberInput"

const setup = () => {
  const onCommit = vi.fn()
  const { container } = render(
    <CommittedNumberInput value={120} min={1} max={512} onCommit={onCommit} />,
  )
  const input = container.querySelector("input") as HTMLInputElement
  input.focus()
  const type = (value: string) => fireEvent.change(input, { target: { value } })
  return { input, onCommit, type }
}

describe("CommittedNumberInput", () => {
  afterEach(cleanup)

  it("reports only the finished number when the focus leaves", () => {
    const { input, onCommit, type } = setup()
    type("12")
    type("125")
    expect(input.value).toBe("125")
    expect(onCommit).not.toHaveBeenCalled()
    fireEvent.blur(input)
    expect(onCommit.mock.calls).toEqual([[125]])
  })

  it("reports the number once on Enter", () => {
    const { input, onCommit, type } = setup()
    type("125")
    fireEvent.keyDown(input, { key: "Enter" })
    expect(onCommit.mock.calls).toEqual([[125]])
  })

  it("discards the input on Escape", () => {
    const { input, onCommit, type } = setup()
    type("125")
    fireEvent.keyDown(input, { key: "Escape" })
    expect(onCommit).not.toHaveBeenCalled()
    expect(input.value).toBe("120")
  })

  it("keeps the value when the field is left empty", () => {
    const { input, onCommit, type } = setup()
    type("1")
    type("")
    expect(input.value).toBe("")
    fireEvent.blur(input)
    expect(onCommit).not.toHaveBeenCalled()
    expect(input.value).toBe("120")
  })

  it("keeps the number in the range", () => {
    const { input, onCommit, type } = setup()
    type("0")
    fireEvent.blur(input)
    expect(onCommit.mock.calls).toEqual([[1]])
  })
})
