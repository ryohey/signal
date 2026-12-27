import { Dialog, DialogActions, DialogTitle } from "@signal-app/ui"
import { render, waitFor } from "@testing-library/react"
import { expect, it } from "vitest"

it("mounts one backdrop and restores editor focus without a Radix trigger", async () => {
  const view = (open: boolean) => (
    <>
      <button type="button">Editor</button>
      <Dialog open={open} aria-describedby={undefined}>
        <DialogTitle>Settings</DialogTitle>
      </Dialog>
    </>
  )
  const { getByRole, rerender } = render(view(false))
  const editor = getByRole("button")
  editor.focus()
  rerender(view(true))
  const dialog = getByRole("dialog", { name: "Settings" })
  expect(dialog).toHaveFocus()
  expect(
    document.body.querySelectorAll(
      ':scope > [data-state="open"]:not([role="dialog"])',
    ),
  ).toHaveLength(1)
  rerender(view(false))
  await waitFor(() => expect(editor).toHaveFocus())
})

it("allows a dialog to override the action alignment", () => {
  const { getByText } = render(
    <DialogActions style={{ justifyContent: "center" }}>Actions</DialogActions>,
  )
  expect(getComputedStyle(getByText("Actions")).justifyContent).toBe("center")
})
