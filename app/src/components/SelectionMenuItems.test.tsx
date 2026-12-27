import { fireEvent, render } from "@testing-library/react"
import { expect, it, vi } from "vitest"
import { SelectionContextItems, SelectionEditItems } from "./SelectionMenuItems"

it("keeps Paste available without a selection and passes no mouse event", () => {
  const paste = vi.fn()
  const action = vi.fn()
  const props = {
    disabled: true,
    cut: action,
    copy: action,
    paste,
    duplicate: action,
    remove: action,
  }
  const { getAllByRole } = render(
    <>
      <ul>
        <SelectionEditItems {...props} selectAll={action} />
      </ul>
      <ul>
        <SelectionContextItems {...props} />
      </ul>
    </>,
  )
  const items = getAllByRole("listitem")
  expect(items.map((item) => item.firstElementChild?.textContent)).toEqual([
    "Cut",
    "Copy",
    "Paste",
    "Delete",
    "Duplicate",
    "Select All",
    "Cut",
    "Copy",
    "Paste",
    "Duplicate",
    "Delete",
  ])
  for (const item of items) {
    fireEvent.click(item)
  }
  expect(paste.mock.calls).toEqual([[], []])
  expect(action).toHaveBeenCalledTimes(1)
})
