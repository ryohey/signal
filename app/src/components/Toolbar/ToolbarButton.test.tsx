import { ToolbarButtonGroupItem } from "@signal-app/ui"
import { fireEvent, render } from "@testing-library/react"
import { expect, it, vi } from "vitest"

it("lets a grouped tool run on mouse down without taking editor focus", () => {
  const select = vi.fn()
  const { getByRole } = render(
    <ToolbarButtonGroupItem selected onMouseDown={select}>
      Pencil
    </ToolbarButtonGroupItem>,
  )
  const tool = getByRole("button")
  expect(tool).toHaveAttribute("data-selected", "true")
  expect(tool.tabIndex).toBe(-1)
  expect(fireEvent.mouseDown(tool)).toBe(false)
  expect(select).toHaveBeenCalledTimes(1)
})
