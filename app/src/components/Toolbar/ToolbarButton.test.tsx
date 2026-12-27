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

it("keeps group spacing and caller overrides when selected", () => {
  const { getByRole } = render(
    <ToolbarButtonGroupItem selected style={{ width: "42px" }}>
      Pencil
    </ToolbarButtonGroupItem>,
  )
  const button = getByRole("button")
  const style = getComputedStyle(button)
  expect(style.width).toBe("42px")
  expect(style.display).toBe("flex")
  expect(style.flexShrink).toBe("1")
})
