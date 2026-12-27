import { Menu, MenuItem, SubMenu } from "@signal-app/ui"
import { fireEvent, render } from "@testing-library/react"
import { expect, it } from "vitest"

it("animates the submenu even when Radix flips it to the left", async () => {
  const { getByText, findByText } = render(
    <Menu trigger={<div>File</div>}>
      <SubMenu trigger={<MenuItem>Export</MenuItem>}>
        <MenuItem>WAV</MenuItem>
      </SubMenu>
    </Menu>,
  )
  fireEvent.keyDown(getByText("File"), { key: "Enter" })
  fireEvent.click(getByText("Export"))
  const menu = (await findByText("WAV")).closest("[data-side]")
  if (!menu) {
    throw new Error("Missing submenu")
  }
  menu.setAttribute("data-side", "left")
  expect(getComputedStyle(menu).animationName).not.toBe("none")
})
