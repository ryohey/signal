type Fiber = {
  type: unknown
  memoizedProps: Record<string, unknown> | null
  stateNode: unknown
  child: Fiber | null
  sibling: Fiber | null
}

// Newer versions of the app mark what is selected or switched on with
// `data-selected` and the like. The version in the stores only changes
// the colors, so this adds the same attributes from the props of its styled
// components. Versions with attributes of their own are left alone.
//
// Runs inside the page, see runtime.ts. Goes after installScreen.
export const installMarkers = () => {
  let isNeeded: boolean | null = null

  const ATTRIBUTES: [prop: string, attribute: string][] = [
    ["selected", "data-selected"],
    ["isSelected", "data-selected"],
    ["active", "data-active"],
    ["disabled", "data-disabled"],
  ]

  const isStyled = ({ type }: Fiber) =>
    typeof type === "object" && type !== null && "__emotion_styles" in type

  // the element a styled component stands for, which comes after a helper
  const elementOf = (fiber: Fiber): Element | null => {
    for (let child = fiber.child; child !== null; child = child.sibling) {
      const element =
        child.stateNode instanceof Element ? child.stateNode : elementOf(child)
      if (element !== null) {
        return element
      }
    }
    return null
  }

  const mark = (fiber: Fiber) => {
    const props = fiber.memoizedProps
    if (props === null || !isStyled(fiber)) {
      return
    }
    const found = ATTRIBUTES.find(([prop]) => prop in props)
    if (found !== undefined) {
      const [prop, attribute] = found
      elementOf(fiber)?.setAttribute(attribute, String(props[prop] === true))
    }
  }

  const markAll = () => {
    if (document.querySelector("canvas") === null) {
      return
    }
    isNeeded ??= document.querySelector("[data-selected]") === null
    if (!isNeeded) {
      return
    }
    const [container, key] =
      [...document.body.children]
        .flatMap((e) => Object.keys(e).map((k) => [e, k] as const))
        .find(([, k]) => k.startsWith("__reactContainer$")) ?? []
    if (container === undefined || key === undefined) {
      return
    }
    // The fiber on the container can be from an earlier rendering, its root
    // knows the current one.
    const root = (container as unknown as Record<string, Fiber>)[key]
      .stateNode as { current: Fiber }
    const rest: (Fiber | null)[] = [root.current]
    while (rest.length > 0) {
      const fiber = rest.pop()
      if (fiber) {
        mark(fiber)
        rest.push(fiber.sibling, fiber.child)
      }
    }
  }

  const screen = window.__screen as unknown as Record<
    string,
    (...args: unknown[]) => unknown
  >
  for (const [name, read] of Object.entries(screen)) {
    screen[name] = (...args) => {
      markAll()
      return read(...args)
    }
  }
}
