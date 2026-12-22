import type { Point, Rect, ScreenLayout } from "./driver.ts"

// Functions in this file run inside the page. Playwright sends their source
// text, so they must not refer to anything outside of their own body.

export type KeyPress = {
  code: string
  ctrlKey: boolean
  shiftKey: boolean
  altKey: boolean
}

export type Modifiers = Omit<KeyPress, "code">

export type PageRuntime = {
  errors: string[]
  measure: () => ScreenLayout
  isReachable: (rect: Rect) => boolean
  settle: () => Promise<void>
  press: (key: KeyPress) => Promise<void>
  pointer: (
    path: Point[],
    modifiers: Modifiers,
    modifiersWhileMoving: Modifiers,
  ) => Promise<void>
  wheel: (at: Point, deltaY: number) => Promise<void>
  input: (selector: string, value: string) => Promise<void>
  provideFile: (bytes: number[]) => void
  readSavedFile: () => number[] | null
}

declare global {
  interface Window {
    __replay: PageRuntime
  }
}

export const installRuntime = () => {
  const PIXELS_PER_MOVE = 10
  let fileToOpen = new Uint8Array()
  let savedFile: Uint8Array | null = null
  const errors: string[] = []

  addEventListener("error", (e) => errors.push(String(e.message)))
  addEventListener("unhandledrejection", (e) => errors.push(String(e.reason)))
  window.alert = (message) => errors.push(`alert: ${message}`)
  window.confirm = () => true
  window.prompt = () => null

  // Opening and saving go through the app's own code, only the OS dialogs are
  // replaced.
  const fileHandle = {
    kind: "file",
    name: "replay.mid",
    getFile: async () => new File([fileToOpen], "replay.mid"),
    createWritable: async () => ({
      write: async (data: ArrayBuffer | Uint8Array) => {
        savedFile = new Uint8Array(data)
      },
      close: async () => {},
    }),
    queryPermission: async () => "granted",
    requestPermission: async () => "granted",
  }
  Object.assign(window, {
    showOpenFilePicker: async () => [fileHandle],
    showSaveFilePicker: async () => fileHandle,
  })

  const nextTask = () =>
    new Promise<void>((resolve) => {
      const channel = new MessageChannel()
      channel.port1.onmessage = () => resolve()
      channel.port2.postMessage(null)
    })

  // React schedules its work with MessageChannel too, so a few tasks later
  // the screen has caught up. No timers, so it takes no real time.
  const settle = async () => {
    for (let i = 0; i < 4; i++) {
      await nextTask()
    }
  }

  const toRect = (element: Element): Rect => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return { x, y, width, height }
  }

  const measure = () => ({
    canvases: [...document.querySelectorAll("canvas")].map(toRect),
    selectables: [...document.querySelectorAll("[data-selected]")].map(toRect),
  })

  // false while a progress or dialog overlay lies on top
  const isReachable = (rect: Rect) =>
    document.elementFromPoint(
      (rect.x + Math.min(rect.x + rect.width, innerWidth)) / 2,
      (rect.y + Math.min(rect.y + rect.height, innerHeight)) / 2,
    ) instanceof HTMLCanvasElement

  const hitCanvas = ({ x, y }: Point) => {
    const element = document.elementFromPoint(x, y)
    if (!(element instanceof HTMLCanvasElement)) {
      throw new Error(
        `this place is ${element === null ? "off the screen" : "covered by something else on the screen, use look to see it"}`,
      )
    }
    return element
  }

  const press = async (key: KeyPress) => {
    const target = document.querySelector("canvas") ?? document.body
    const init = {
      ...key,
      key: key.code,
      bubbles: true,
      cancelable: true,
    }
    target.dispatchEvent(new KeyboardEvent("keydown", init))
    target.dispatchEvent(new KeyboardEvent("keyup", init))
    await settle()
  }

  const pointer = async (
    path: Point[],
    modifiers: Modifiers,
    modifiersWhileMoving: Modifiers,
  ) => {
    const canvas = hitCanvas(path[0])
    for (const point of path) {
      if (hitCanvas(point) !== canvas) {
        throw new Error("the drag leaves the canvas it started on")
      }
    }
    const fire = (
      type: string,
      { x, y }: Point,
      buttons: number,
      keys = modifiers,
    ) =>
      canvas.dispatchEvent(
        new MouseEvent(type, {
          bubbles: true,
          cancelable: true,
          view: window,
          detail: 1,
          button: 0,
          buttons,
          clientX: x,
          clientY: y,
          ...keys,
        }),
      )

    const start = path[0]
    fire("mousemove", start, 0)
    fire("mousedown", start, 1)
    await settle()
    let last = start
    for (const next of path.slice(1)) {
      // Drawing gestures depend on how far the pointer jumps between events.
      const distance = Math.hypot(next.x - last.x, next.y - last.y)
      const moves = Math.max(4, Math.ceil(distance / PIXELS_PER_MOVE))
      for (let i = 1; i <= moves; i++) {
        const ratio = i / moves
        fire(
          "mousemove",
          {
            x: Math.round(last.x + (next.x - last.x) * ratio),
            y: Math.round(last.y + (next.y - last.y) * ratio),
          },
          1,
          modifiersWhileMoving,
        )
        await settle()
      }
      last = next
    }
    fire("mouseup", last, 0)
    fire("click", last, 0)
    await settle()
  }

  const wheel = async ({ x, y }: Point, deltaY: number) => {
    hitCanvas({ x, y }).dispatchEvent(
      new WheelEvent("wheel", {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX: x,
        clientY: y,
        deltaY,
      }),
    )
    await settle()
  }

  const input = async (selector: string, value: string) => {
    const element = document.querySelector(selector)
    if (!(element instanceof HTMLInputElement)) {
      throw new Error(`no input for ${selector}`)
    }
    element.focus()
    // React overrides the value property on the element itself, so its change
    // tracking only notices values set through the prototype.
    Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      "value",
    )?.set?.call(element, value)
    element.dispatchEvent(new Event("input", { bubbles: true }))
    await settle()
    element.blur()
    await settle()
  }

  window.__replay = {
    errors,
    measure,
    isReachable,
    settle,
    press,
    pointer,
    wheel,
    input,
    provideFile: (bytes) => {
      fileToOpen = new Uint8Array(bytes)
    },
    readSavedFile: () => {
      const file = savedFile
      savedFile = null
      return file && [...file]
    },
  }
}

// The song is checked, not the picture. Without a GPU, skipping the draw calls
// more than halves the time of a replay.
export const skipDrawing = () => {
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
