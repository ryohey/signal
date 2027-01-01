import { act, render } from "@testing-library/react"
import { Profiler } from "react"
import { expect, it, vi } from "vitest"
import {
  CompactMenuPortal,
  EditMenuChildren,
  EditMenuChildrenProvider,
  EditMenuPortal,
} from "./EditMenuPortal"

const Example = (props: { item?: string; open?: boolean }) => (
  <EditMenuChildrenProvider>
    {props.open && (
      <menu>
        <EditMenuChildren divider="-" />
      </menu>
    )}
    {props.item && <EditMenuPortal>{[props.item]}</EditMenuPortal>}
    <CompactMenuPortal>compact</CompactMenuPortal>
  </EditMenuChildrenProvider>
)

it("does not render again when the items change while the menu is closed", () => {
  const onRender = vi.fn()
  const example = (item: string) => (
    <Profiler id="menu" onRender={onRender}>
      <Example item={item} />
    </Profiler>
  )
  const { rerender } = render(example("Cut"))
  onRender.mockClear()
  act(() => rerender(example("Copy")))
  expect(onRender).toHaveBeenCalledTimes(1)
})

it("shows the current items of its place while the menu is open", () => {
  const { container, rerender } = render(<Example item="Cut" />)
  rerender(<Example item="Cut" open />)
  expect(container).toHaveTextContent(/^-Cut$/)
  rerender(<Example item="Copy" open />)
  expect(container).toHaveTextContent(/^-Copy$/)
  rerender(<Example open />)
  expect(container).toHaveTextContent(/^$/)
})
