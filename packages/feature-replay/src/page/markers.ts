type Fiber = {
  type: unknown
  memoizedProps: Record<string, unknown> | null
  return: Fiber | null
}

// Newer versions of the app mark what is selected or switched on with
// `data-selected` and `data-active`. The versions in the stores only change
// the colors, so this adds the same attributes from the props the component of
// an element was given. Versions with attributes of their own are left alone.
//
// Runs inside the page, see runtime.ts. Goes after installScreen.
export const installMarkers = () => {
  let isNeeded: boolean | null = null

  const PROPS: [prop: string, attribute: string][] = [
    ["selected", "data-selected"],
    ["isSelected", "data-selected"],
    ["active", "data-active"],
  ]

  const fiberOf = (element: Element): Fiber | null => {
    const key = Object.keys(element).find((k) => k.startsWith("__reactFiber$"))
    return key === undefined
      ? null
      : (element as unknown as Record<string, Fiber>)[key]
  }

  // Styled components sit directly around the element they style.
  const mark = (element: Element) => {
    for (
      let fiber = fiberOf(element)?.return;
      fiber && typeof fiber.type !== "string";
      fiber = fiber.return
    ) {
      const isStyled =
        typeof fiber.type === "object" &&
        fiber.type !== null &&
        "__emotion_styles" in fiber.type
      for (const [prop, attribute] of PROPS) {
        const props = fiber.memoizedProps
        if (isStyled && props !== null && prop in props) {
          element.setAttribute(attribute, String(props[prop] === true))
          return
        }
      }
    }
  }

  const markAll = () => {
    if (document.querySelector("canvas") === null) {
      return
    }
    isNeeded ??= document.querySelector("[data-selected]") === null
    if (isNeeded) {
      document.querySelectorAll("body *").forEach(mark)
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
