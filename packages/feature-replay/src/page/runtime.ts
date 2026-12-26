import type { Extra } from "../steps.ts"
import { installBluetooth, type PageBluetooth } from "./bluetooth.ts"
import { installClock, type PageClock } from "./clock.ts"
import { installCloud, type PageCloud } from "./cloud.ts"
import { installDesktop, type PageDesktop } from "./desktop.ts"
import { installEnvironment, type PageEnvironment } from "./environment.ts"
import { installInput, type PageInput } from "./input.ts"
import { installMarkers } from "./markers.ts"
import { installScreen, type PageScreen } from "./screen.ts"

// Playwright sends the source text of these functions to the page, so they
// must not refer to anything outside of their own body but the globals below.

declare global {
  interface Window {
    __bluetooth: PageBluetooth
    __clock: PageClock
    __cloud: PageCloud
    __desktop: PageDesktop
    __environment: PageEnvironment
    __input: PageInput
    __screen: PageScreen
  }
}

// The song is checked, not the picture. Without a GPU, skipping the draw calls
// more than halves the time of a replay.
const skipDrawing = () => {
  const methods = [
    "drawArrays",
    "drawElements",
    "drawArraysInstanced",
    "drawElementsInstanced",
    "clear",
    "bufferData",
    "bufferSubData",
    "texImage2D",
  ]
  for (const { prototype } of [WebGLRenderingContext, WebGL2RenderingContext]) {
    for (const method of methods) {
      if (method in prototype) {
        Object.defineProperty(prototype, method, { value: () => {} })
      }
    }
  }
}

// A browser or a graphics driver that only has WebGL 1 answers with null when
// it is asked for WebGL 2.
const removeWebGL2 = () => {
  for (const { prototype } of [HTMLCanvasElement, OffscreenCanvas]) {
    const getContext = prototype.getContext as (
      ...args: unknown[]
    ) => RenderingContext | null
    Object.defineProperty(prototype, "getContext", {
      value(this: unknown, type: string, ...rest: unknown[]) {
        return type === "webgl2" ? null : getContext.call(this, type, ...rest)
      },
    })
  }
}

const removeMIDIInput = () => {
  const requestMIDIAccess = navigator.requestMIDIAccess.bind(navigator)
  Object.defineProperty(navigator, "requestMIDIAccess", {
    value: async () => {
      const access = await requestMIDIAccess()
      const inputs = access.inputs as unknown as Map<string, MIDIInput>
      inputs.clear()
      return access
    },
  })
}

// Animations run in real time, and some dialogs stay until theirs has ended.
const skipAnimations = () => {
  window.addEventListener("DOMContentLoaded", () => {
    const style = document.createElement("style")
    style.textContent =
      "*, ::before, ::after { animation: none !important; transition: none !important }"
    document.head.append(style)
  })
}

export const pageScripts = ({
  draws,
  extras,
}: {
  draws: boolean
  extras: readonly Extra[]
}) => [
  installCloud,
  installClock,
  installEnvironment,
  ...(extras.includes("bluetooth") ? [installBluetooth] : []),
  ...(extras.includes("desktop") ? [installDesktop] : []),
  ...(extras.includes("webgl1") ? [removeWebGL2] : []),
  ...(extras.includes("noMidiInput") ? [removeMIDIInput] : []),
  installInput,
  installScreen,
  installMarkers,
  skipAnimations,
  ...(draws ? [] : [skipDrawing]),
]
