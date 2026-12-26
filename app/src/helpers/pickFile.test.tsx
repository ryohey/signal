import { Menu, MenuItem } from "@signal-app/ui"
import { act, fireEvent, render, waitFor } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { pickFile } from "./pickFile"

const getInput = () =>
  document.querySelector<HTMLInputElement>("input[type=file]")

describe("pickFile", () => {
  it("returns the file although the menu closes when the dialog opens", async () => {
    const onPick = vi.fn()
    const { getByText, queryByText } = render(
      <Menu trigger={<button type="button">File</button>}>
        <MenuItem onClick={async () => onPick(await pickFile(".mid"))}>
          Open
        </MenuItem>
      </Menu>,
    )
    fireEvent.keyDown(getByText("File"), { key: "Enter" })
    fireEvent.click(getByText("Open"))
    act(() => {
      window.dispatchEvent(new Event("blur"))
    })
    expect(queryByText("Open")).toBeNull()

    const file = new File([], "song.mid")
    const input = getInput()
    expect(input?.accept).toBe(".mid")
    Object.defineProperty(input, "files", {
      value: { length: 1, item: () => file },
    })
    input?.dispatchEvent(new Event("change"))

    await waitFor(() => expect(onPick).toHaveBeenCalledWith(file))
    expect(getInput()).toBeNull()
  })

  it("returns null when the dialog is cancelled", async () => {
    const result = pickFile()
    getInput()?.dispatchEvent(new Event("cancel"))
    expect(await result).toBeNull()
    expect(getInput()).toBeNull()
  })
})
