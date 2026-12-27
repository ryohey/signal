import { Menu, MenuItem } from "@signal-app/ui"
import { fireEvent, render, waitFor } from "@testing-library/react"
import { expect, it, vi } from "vitest"

it("closes once after an enabled action and restores editor focus", async () => {
  const change = vi.fn()
  const select = vi.fn()
  const { getByText, queryByText } = render(
    <>
      <button type="button">Editor</button>
      <Menu trigger={<div>Edit</div>} onOpenChange={change}>
        <MenuItem disabled onClick={select}>
          Cut
        </MenuItem>
        <MenuItem onClick={select}>Paste</MenuItem>
      </Menu>
    </>,
  )
  getByText("Editor").focus()
  fireEvent.keyDown(getByText("Edit"), { key: "Enter" })
  fireEvent.click(getByText("Cut"))
  expect(select).not.toHaveBeenCalled()
  fireEvent.click(getByText("Paste"))
  expect(select).toHaveBeenCalledTimes(1)
  expect(change.mock.calls).toEqual([[true], [false]])
  expect(queryByText("Paste")).toBeNull()
  await waitFor(() => expect(getByText("Editor")).toHaveFocus())
})
