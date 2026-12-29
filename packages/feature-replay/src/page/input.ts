import type { Point, Rect } from "../driver.ts"

export type KeyPress = {
  code: string
  key: string
  ctrlKey: boolean
  shiftKey: boolean
  altKey: boolean
}
export type Modifiers = Omit<KeyPress, "code" | "key">

export type Gesture = {
  path: Point[]
  button: "left" | "middle" | "right"
  times: number
  modifiers: Modifiers
  modifiersWhileMoving: Modifiers
  restAtEnd: number // milliseconds
  // the surface to stay on, if the gesture is on a canvas
  surface: Rect | null
}

export type PageInput = {
  settle: () => Promise<void>
  press: (key: KeyPress) => Promise<void>
  // asks the app to save, whatever has the focus
  pressSave: () => Promise<void>
  pointer: (gesture: Gesture) => Promise<void>
  // throws if the path leaves the surface or is covered by something else
  checkPath: (path: Point[], surface: Rect | null) => void
  wheel: (
    at: Point,
    delta: Point,
    notches: number,
    modifiers: Modifiers,
  ) => Promise<void>
  // puts the value into the field that has the focus
  fill: (value: string, finish: KeyPress | null) => Promise<void>
  focusAt: (at: Point) => Promise<void>
}

// Does what a browser does when somebody uses the mouse and the keyboard,
// including the parts that events made by a script do not trigger: moving the
// focus, the clipboard events, and Enter on a button.
//
// Runs inside the page, see runtime.ts.
export const installInput = () => {
  const PIXELS_PER_MOVE = 10
  const MILLISECONDS_PER_MOVE = 16
  const BUTTONS = {
    left: { button: 0, buttons: 1 },
    middle: { button: 1, buttons: 4 },
    right: { button: 2, buttons: 2 },
  }
  const FOCUSABLE =
    "[tabindex], input, select, textarea, button, a[href], [contenteditable]"
  const NO_MODIFIERS = { ctrlKey: false, shiftKey: false, altKey: false }

  // Pointers made by a script cannot be captured.
  const captured = new Set<Element>()
  Element.prototype.setPointerCapture = function () {
    captured.add(this)
  }
  Element.prototype.hasPointerCapture = function () {
    return captured.has(this)
  }
  Element.prototype.releasePointerCapture = function () {
    captured.delete(this)
  }

  const nextTask = () =>
    new Promise<void>((resolve) => {
      const channel = new MessageChannel()
      channel.port1.onmessage = () => resolve()
      channel.port2.postMessage(null)
    })

  // React schedules its work with MessageChannel too, so a few tasks later
  // the screen has caught up.
  const settle = async () => {
    for (let i = 0; i < 4; i++) {
      await nextTask()
    }
  }

  const dispatchKey = (
    target: Element,
    type: string,
    { code, key, ...modifiers }: KeyPress,
  ) => {
    // React ignores a keypress that has no character code
    const characterCode = key === "Enter" ? 13 : key.charCodeAt(0)
    const init: KeyboardEventInit & { charCode: number; keyCode: number } = {
      code,
      key,
      ...modifiers,
      charCode: type === "keypress" ? characterCode : 0,
      keyCode: type === "keypress" ? characterCode : 0,
      bubbles: true,
      cancelable: true,
    }
    return target.dispatchEvent(new KeyboardEvent(type, init))
  }

  const CLIPBOARD_EVENTS: Record<string, string> = {
    KeyC: "copy",
    KeyX: "cut",
    KeyV: "paste",
  }

  const pressOn = async (target: Element, press: KeyPress) => {
    const { code, key, ctrlKey } = press
    const isAccepted = dispatchKey(target, "keydown", press)
    if (isAccepted) {
      if (ctrlKey && code in CLIPBOARD_EVENTS) {
        target.dispatchEvent(
          new ClipboardEvent(CLIPBOARD_EVENTS[code], {
            bubbles: true,
            cancelable: true,
            clipboardData: new DataTransfer(),
          }),
        )
      } else if (!ctrlKey && (key.length === 1 || key === "Enter")) {
        const isTyped = dispatchKey(target, "keypress", press)
        if (
          isTyped &&
          target instanceof HTMLButtonElement &&
          (key === "Enter" || key === " ")
        ) {
          target.click()
        }
      }
    }
    await settle()
    dispatchKey(target.isConnected ? target : document.body, "keyup", press)
    await settle()
  }

  const moveFocus = (target: Element) => {
    const focusable = target.closest<HTMLElement>(FOCUSABLE)
    if (focusable !== null) {
      focusable.focus({ preventScroll: true })
    } else if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }
  }

  const hit = ({ x, y }: Point, needsCanvas: boolean) => {
    const element = document.elementFromPoint(x, y)
    if (element === null) {
      throw new Error("this place is off the screen")
    }
    // some canvases leave the mouse to the element around them
    const isCanvas =
      element instanceof HTMLCanvasElement ||
      element.querySelector(":scope > canvas") !== null
    if (needsCanvas && !isCanvas) {
      throw new Error(
        "this place is covered by something else on the screen, use look to see it",
      )
    }
    return element
  }

  const checkPath = (path: Point[], surface: Rect | null) => {
    for (const point of path) {
      const { x, y } = point
      if (
        surface !== null &&
        (x < surface.x ||
          y < surface.y ||
          x >= surface.x + surface.width ||
          y >= surface.y + surface.height)
      ) {
        throw new Error("this place is scrolled out of the screen")
      }
      hit(point, surface !== null)
    }
  }

  const fire = (
    target: Element,
    type: string,
    { x, y }: Point,
    init: MouseEventInit,
  ) => {
    const isPointer = type.startsWith("pointer")
    const common = {
      bubbles: true,
      cancelable: true,
      composed: true,
      view: window,
      clientX: x,
      clientY: y,
      ...init,
    }
    return target.dispatchEvent(
      isPointer
        ? new PointerEvent(type, {
            ...common,
            pointerId: 1,
            isPrimary: true,
            pointerType: "mouse",
          })
        : new MouseEvent(type, common),
    )
  }

  const pointer = async ({
    path,
    button: buttonName,
    times,
    modifiers,
    modifiersWhileMoving,
    restAtEnd,
    surface,
  }: Gesture) => {
    const { button, buttons } = BUTTONS[buttonName]
    const [start] = path
    const isOnCanvas = surface !== null
    checkPath(path, surface)

    const first = hit(start, isOnCanvas)
    // Only the element that was pressed knows about the drag on a canvas.
    const targetAt = (point: Point) =>
      isOnCanvas
        ? first
        : (document.elementFromPoint(point.x, point.y) ?? first)

    fire(first, "pointermove", start, { buttons: 0, ...modifiers })
    fire(first, "mousemove", start, { buttons: 0, ...modifiers })
    let last = start

    for (let detail = 1; detail <= times; detail++) {
      const down = hit(start, false)
      const pressed = { button, buttons, detail, ...modifiers }
      fire(down, "pointerdown", start, pressed)
      if (fire(down, "mousedown", start, pressed)) {
        moveFocus(down)
      }
      await settle()
      if (buttonName === "right") {
        fire(hit(start, false), "contextmenu", start, pressed)
        await settle()
      }

      for (const next of path.slice(1)) {
        // Drawing gestures depend on how far the pointer jumps between events.
        const distance = Math.hypot(next.x - last.x, next.y - last.y)
        const moves = Math.max(4, Math.ceil(distance / PIXELS_PER_MOVE))
        let previous = last
        for (let i = 1; i <= moves; i++) {
          const ratio = i / moves
          const point = {
            x: Math.round(last.x + (next.x - last.x) * ratio),
            y: Math.round(last.y + (next.y - last.y) * ratio),
          }
          const init = {
            buttons,
            movementX: point.x - previous.x,
            movementY: point.y - previous.y,
            ...modifiersWhileMoving,
          }
          previous = point
          const target = targetAt(point)
          fire(target, "pointermove", point, init)
          fire(target, "mousemove", point, init)
          await window.__clock.advance(MILLISECONDS_PER_MOVE)
          await settle()
        }
        last = next
      }

      if (restAtEnd > 0) {
        await window.__clock.advance(restAtEnd)
        await settle()
      }

      const released = { button, buttons: 0, detail, ...modifiers }
      const up = targetAt(last)
      fire(up, "pointerup", last, released)
      fire(up, "mouseup", last, released)
      // the browser clicks what is under both ends of the press
      if (buttonName === "left" && down.isConnected && up === down) {
        fire(down, "click", last, released)
      }
      await settle()
      if (detail === 2 && buttonName === "left" && down.isConnected) {
        fire(down, "dblclick", last, released)
        await settle()
      }
      if (detail < times) {
        await window.__clock.advance(MILLISECONDS_PER_MOVE)
      }
    }
    captured.clear()
  }

  const wheel = async (
    at: Point,
    delta: Point,
    notches: number,
    modifiers: Modifiers,
  ) => {
    for (let i = 0; i < notches; i++) {
      const init: WheelEventInit & {
        wheelDeltaX: number
        wheelDeltaY: number
      } = {
        bubbles: true,
        cancelable: true,
        view: window,
        clientX: at.x,
        clientY: at.y,
        deltaX: delta.x,
        deltaY: delta.y,
        // tells a mouse from a touchpad
        wheelDeltaX: Math.sign(-delta.x) * 120,
        wheelDeltaY: Math.sign(-delta.y) * 120,
        ...modifiers,
      }
      hit(at, false).dispatchEvent(new WheelEvent("wheel", init))
      await settle()
    }
  }

  const setNativeValue = (
    element: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
    value: string,
  ) => {
    // React overrides the value property on the element itself, so its change
    // tracking only notices values set through the prototype.
    const { prototype } =
      [HTMLInputElement, HTMLTextAreaElement].find(
        (type) => element instanceof type,
      ) ?? HTMLSelectElement
    Object.getOwnPropertyDescriptor(prototype, "value")?.set?.call(
      element,
      value,
    )
  }

  const fill = async (value: string, finish: KeyPress | null) => {
    const element = document.activeElement
    if (element instanceof HTMLSelectElement) {
      const options = [...element.options]
      const option = options.find(
        (o) => o.text.replace(/\s+/g, " ").trim() === value,
      )
      if (option === undefined) {
        throw new Error(
          `no option "${value}" (options: ${options.map((o) => o.text).join(", ")})`,
        )
      }
      setNativeValue(element, option.value)
      element.dispatchEvent(new Event("change", { bubbles: true }))
    } else if (
      (element instanceof HTMLInputElement ||
        element instanceof HTMLTextAreaElement) &&
      !element.disabled
    ) {
      setNativeValue(element, value)
      element.dispatchEvent(new Event("input", { bubbles: true }))
    } else {
      throw new Error("there is no field to type into")
    }
    await settle()
    if (finish !== null) {
      await pressOn(element, finish)
      if (finish.key === "Tab" && document.activeElement === element) {
        // the browser moves the focus by itself, but not for a made-up key
        moveFocus(element.parentElement ?? document.body)
      }
    } else {
      // like a click right next to the field
      moveFocus(element.parentElement ?? document.body)
    }
    await settle()
  }

  window.__input = {
    settle,
    press: (key) => pressOn(document.activeElement ?? document.body, key),
    pressSave: async () => {
      const target = document.querySelector("canvas") ?? document.body
      const save = { ...NO_MODIFIERS, code: "KeyS", key: "s", ctrlKey: true }
      dispatchKey(target, "keydown", save)
      dispatchKey(target, "keyup", save)
      await settle()
    },
    pointer,
    checkPath,
    wheel,
    fill,
    focusAt: async (at) => {
      moveFocus(hit(at, false))
      await settle()
    },
  }
}
