import { Checkbox } from "@signal-app/ui"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { useState } from "react"
import { expect, it } from "vitest"

it("toggles a boolean with the label and Space", async () => {
  function Example() {
    const [checked, setChecked] = useState(false)
    return <Checkbox label="Triplet" checked={checked} onChange={setChecked} />
  }
  const user = userEvent.setup()
  render(<Example />)
  const input = screen.getByRole("checkbox", { name: "Triplet" })
  await user.click(screen.getByText("Triplet"))
  expect(input).toBeChecked()
  expect(input).toHaveFocus()
  await user.keyboard(" ")
  expect(input).not.toBeChecked()
})
