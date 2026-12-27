// @vitest-environment jsdom
import { expect, it, vi } from "vitest"
import { installScreen } from "./screen.ts"

it("finds toolbar actions without their icons or neighboring controls", () => {
  vi.stubGlobal("CanvasRenderingContext2D", class {})
  try {
    installScreen()
    document.body.innerHTML = `<section><button data-toolbar-action="selection" data-selected="true"></button></section>
  <div><button data-toolbar-action="instrument">Piano</button></div>`
    expect(window.__screen.find({ on: "toolbar.selection" }).value).toBe(true)
    expect(window.__screen.find({ on: "toolbar.instrument" }).value).toBe(
      "Piano",
    )
  } finally {
    vi.unstubAllGlobals()
  }
})
