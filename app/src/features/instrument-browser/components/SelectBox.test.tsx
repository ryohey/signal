import { render } from "@testing-library/react"
import { expect, it } from "vitest"
import { SelectBox } from "./SelectBox"

it("moves the highlight when the selected instrument changes", () => {
  const items = [
    { label: "Piano", value: 0 },
    { label: "Strings", value: 1 },
  ]
  const view = (value: number) => (
    <div style={{ "--color-theme": "red" } as React.CSSProperties}>
      <SelectBox items={items} selectedValue={value} onChange={() => {}} />
    </div>
  )
  const { getByText, rerender } = render(view(0))
  const color = (name: string) =>
    getComputedStyle(getByText(name)).backgroundColor
  expect(color("Piano")).toBe("rgb(255, 0, 0)")
  rerender(view(1))
  expect(color("Strings")).toBe("rgb(255, 0, 0)")
  expect(color("Piano")).not.toBe(color("Strings"))
})
