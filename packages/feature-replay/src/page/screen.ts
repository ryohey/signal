import type { Rect, ScreenLayout } from "../driver.ts"
import type { ElementTarget } from "../steps.ts"

// What the page finds for a target. Tracks are given by their position.
export type ElementQuery =
  | Exclude<ElementTarget, { at: { track: string } }>
  | {
      on: Extract<ElementTarget, { at: { track: string } }>["on"]
      at: { trackIndex: number }
    }

export type FoundElement = {
  rect: Rect
  value: string | number | boolean
  // the ends of a slider
  range: { min: number; max: number } | null
}

export type PageScreen = {
  measure: () => ScreenLayout
  find: (query: ElementQuery) => FoundElement
  // null if it is not on the screen
  readValue: (query: ElementQuery) => FoundElement["value"] | null
  isVisible: (text: string) => boolean
  readDialog: () => string | null
  readMenu: () => string[]
  readEventList: () => string[][]
  readCloudFiles: () => string[]
  // everything at once, for comparing two versions
  readEverything: () => {
    texts: string[]
    marks: string[]
    fields: (string | number | boolean)[]
    buttons: string[]
  }
}

// Finds things on the screen by what the user can see of them: their text, or
// the picture on them. The app has no labels for assistive technology that
// could be used instead.
//
// Runs inside the page, see runtime.ts.
export const installScreen = () => {
  // the beginning of the path of the icon
  const ICONS: Record<string, string> = {
    rewind: "M11.5,12L20,18V6",
    stop: "M18,18H6V6",
    play: "M8,5.14V19.14",
    pause: "M14,19H18V5",
    circle: "M19,12C19,15.86",
    fastForward: "M13,6V18L21.5,12",
    loop: "M17.65,6.35",
    metronome: "M12,1.75L8.57",
    list: "M7,5H21V7H7V5",
    tab: "M20,18H22V6H20",
    headphones: "M12,1C7,1 3,5 3,10",
    volumeOff: "M12,4L9.91,6.09",
    volumeHigh: "M14,3.23V5.29",
    layers: "M12,16L19.36,10.27",
    bluetooth: "M14.88,16.29",
    dots: "M16,12A2,2",
    plus: "M19,13H13V19",
    minus: "M19,13H5V11",
    menuLeft: "M14,7L9,12",
    note: "M12 3V13.55",
    up: "M7.41,15.41",
    down: "M7.41,8.58",
    dropDown: "M7,10L12,15",
  }

  // the background of the logos
  // Some brands changed their color between versions of the icons
  const SHARE_COLORS: Record<string, string[]> = {
    X: ["#000000"],
    Facebook: ["#0866FF", "#0965FE"],
    WhatsApp: ["#25D366"],
    VK: ["#0077FF", "#4C75A3"],
    Weibo: ["#E6162D", "#DF2029"],
    Email: ["#7f7f7f"],
  }

  const toRect = (element: Element): Rect => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return { x, y, width, height }
  }

  const fail = (what: string): never => {
    throw new Error(`${what} is not on the screen`)
  }

  const isShown = (element: Element) =>
    element.getClientRects().length > 0 &&
    element.checkVisibility({ visibilityProperty: true })

  // not covered by a dialog, a menu, or the edge of a list
  const isOnTop = (element: Element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    const top = document.elementFromPoint(x + width / 2, y + height / 2)
    return top !== null && (element.contains(top) || top.contains(element))
  }

  const normalize = (text: string) => text.replace(/\s+/g, " ").trim()

  // A bare span only keeps a text apart from its siblings, see "Text and Page
  // Translation" in app/README.md. Its text counts as the text of the parent.
  const isBareSpan = (node: Node) =>
    node instanceof HTMLSpanElement &&
    node.attributes.length === 0 &&
    node.childElementCount === 0

  const ownText = (element: Element) =>
    normalize(
      [...element.childNodes]
        .filter((n) => n.nodeType === Node.TEXT_NODE || isBareSpan(n))
        .map((n) => n.textContent ?? "")
        .join(""),
    )

  const withoutPicture = (text: string) =>
    normalize(text.replace(/\p{Extended_Pictographic}|\uFE0F|\u200D/gu, ""))

  const withText = (text: string, root: ParentNode = document.body) => {
    const matches = [...root.querySelectorAll("*")].filter(
      (e) =>
        !e.matches("script, style, option") &&
        !isBareSpan(e) &&
        (ownText(e) === text || withoutPicture(ownText(e)) === text) &&
        isShown(e),
    )
    return matches.filter((e) => !matches.some((o) => o !== e && e.contains(o)))
  }

  const iconsIn = (name: string, root: ParentNode = document) =>
    [...root.querySelectorAll("svg")].filter(
      (svg) =>
        svg
          .querySelector("path")
          ?.getAttribute("d")
          ?.startsWith(ICONS[name]) === true && isShown(svg),
    )

  // the button around an icon
  const buttonWith = (
    icons: string[],
    root: ParentNode | null | undefined,
    what: string,
  ): Element => {
    for (const icon of icons) {
      const [svg] = root ? iconsIn(icon, root) : []
      if (svg?.parentElement) {
        return svg.parentElement
      }
    }
    return fail(what)
  }

  const dialogs = () =>
    [...document.querySelectorAll("[role=dialog], [role=alertdialog]")].filter(
      isShown,
    )
  const topDialog = () => dialogs().at(-1) ?? null

  const FIELDS = "input, select, textarea, [role=slider], [role=checkbox]"

  const findField = (name: string | undefined, index = 1): Element => {
    const root = topDialog() ?? document.body
    if (name === undefined) {
      const fields = [...root.querySelectorAll(FIELDS)].filter(isShown)
      return fields[index - 1] ?? fail(`field number ${index}`)
    }
    const label = withText(name, root)[index - 1]
    if (label === undefined) {
      return fail(`the field "${name}"`)
    }
    const [radio] = [label.parentElement, label.parentElement?.parentElement]
      .map((e) => e?.querySelector("[data-radio-button]"))
      .filter((e) => e != null)
    if (radio !== undefined) {
      return radio
    }
    for (
      let container: Element | null = label;
      container !== null && root.contains(container);
      container = container.parentElement
    ) {
      const fields = [...container.querySelectorAll(FIELDS)]
      if (fields.length > 0) {
        // several labels and their fields may stand next to each other
        const isAfterLabel = (field: Element) =>
          (label.compareDocumentPosition(field) &
            Node.DOCUMENT_POSITION_FOLLOWING) !==
          0
        return fields.find(isAfterLabel) ?? fields[0]
      }
    }
    return fail(`a field for "${name}"`)
  }

  const readEventRows = (): { header: Element[]; rows: Element[] } | null => {
    for (const cell of withText("Tick")) {
      const header = cell.parentElement
      // versions without the column Number have 4
      const columnCount = header?.childElementCount
      if (header != null && (columnCount === 4 || columnCount === 5)) {
        const list = header.parentElement?.parentElement
        // in older versions the rows only had a tabindex
        const rows = [
          ...(list?.querySelectorAll("[data-event-id], [tabindex='-1']") ?? []),
        ]
          .filter(
            (row) => row.childElementCount === columnCount && isShown(row),
          )
          .sort((a, b) => toRect(a).y - toRect(b).y)
        return { header: [...header.children], rows }
      }
    }
    return null
  }

  const findCell = (row: number, column: string): Element => {
    const list = readEventRows()
    const index = list?.header.findIndex((c) => ownText(c) === column) ?? -1
    const cell = list?.rows[row - 1]?.children[index]
    return cell === undefined
      ? fail(`row ${row} of the event list`)
      : (cell.querySelector("input") ?? cell)
  }

  const transport = () =>
    document.querySelector("#tempo-input")?.closest("form, div")?.parentElement

  const scrollBar = (direction: string) =>
    [...document.querySelectorAll(`.ScrollBar.${direction}`)].find(isShown)

  const slider = (index: number) =>
    [...document.querySelectorAll("[role=slider]")].filter(
      (s) => isShown(s) && !dialogs().some((d) => d.contains(s)),
    )[index]

  const trackNameElement = () =>
    iconsIn("menuLeft")[0]?.closest("button")?.nextElementSibling

  // The tools for drawing curves come in a fixed order.
  const curveTools = () => {
    const [firstTab] = withText("Velocity").filter((e) =>
      e.closest("[data-selected]"),
    )
    const tabs =
      firstTab?.closest("[data-selected]")?.parentElement?.parentElement
    return [...(tabs?.nextElementSibling?.children ?? [])]
  }

  const quantize = () => iconsIn("note")[0]?.closest("button")

  const findWidget = (on: string): Element | null | undefined => {
    const [group, name, part] = on.split(".")
    switch (group) {
      case "transport": {
        const bar = transport()
        switch (name) {
          case "tempo":
            return document.querySelector("#tempo-input")
          case "position":
            return [...(bar?.querySelectorAll("*") ?? [])].find((e) =>
              /^\d+:\d+:\d+$/.test(ownText(e)),
            )
          case "play":
            return buttonWith(["play", "pause"], bar, on)
          case "record":
            return buttonWith(["circle"], bar, on)
          default:
            return buttonWith([name], bar, on)
        }
      }
      case "toolbar": {
        const button = document.querySelector(`[data-toolbar-action="${name}"]`)
        if (button) {
          return button
        }
        // Older builds lack action attributes. Keep their icon and layout lookups.
        switch (name) {
          case "trackList":
            return iconsIn("menuLeft")[0]?.closest("button")
          case "trackName":
            return trackNameElement()
          case "eventList":
            return iconsIn("list")[0]?.closest("button")
          case "instrument":
            return iconsIn("list")[0]
              ?.closest("button")
              ?.parentElement?.querySelector("button span")
              ?.closest("button")
          case "volume":
            return slider(0)
          case "pan":
            return slider(1)
          case "pencil":
          case "selection": {
            const tools =
              quantize()?.parentElement?.previousElementSibling?.children
            return tools?.[name === "pencil" ? 0 : 1]
          }
          case "quantize":
            return quantize()
          case "quantizeValue":
            return quantize()?.nextElementSibling
          case "autoScroll":
            return iconsIn("tab")[0]?.closest("button")
        }
        return null
      }
      case "eventList":
        return iconsIn("plus", readEventRows()?.header[1])[0]?.closest("button")
      case "quantize": {
        const popup = document.querySelector(".button-up")?.parentElement
        return popup?.querySelector(`.button-${name}`)
      }
      case "settings":
        return buttonWith([name], topDialog(), on)
      case "control":
        switch (name) {
          case "pencil":
            return curveTools()[0]
          case "line":
            return curveTools()[1]
          case "curve":
            return curveTools()[2]?.children[0]
          case "curveMenu":
            return curveTools()[2]?.children[1]
          case "settings":
            return iconsIn("dots")[0]?.parentElement
        }
        return null
      case "scrollbar": {
        const bar = scrollBar(name)
        switch (part) {
          case "back":
            return bar?.querySelector(".button-backward")
          case "forward":
            return bar?.querySelector(".button-forward")
          case "zoomIn":
            return buttonWith(["plus"], bar, on)
          case "zoomOut":
            return buttonWith(["minus"], bar, on)
          case "resetZoom":
            return buttonWith(["circle"], bar, on)
        }
        return null
      }
      case "dialog":
        return iconsIn("down", topDialog() ?? document)[0]?.closest("button")
      default:
        return null
    }
  }

  const trackRows = () =>
    [...document.querySelectorAll("[data-selected][tabindex='-1']")].filter(
      (e) => iconsIn("headphones", e).length > 0,
    )

  const findInTrackRow = (on: string, trackIndex: number) => {
    const row = trackRows()[trackIndex]
    if (row === undefined) {
      return fail(`track number ${trackIndex + 1} of the track list`)
    }
    switch (on) {
      case "trackList":
        return row
      case "trackList.icon":
        return row.querySelector("[data-selected]")
      case "trackList.solo":
        return buttonWith(["headphones"], row, on)
      case "trackList.mute":
        return buttonWith(["volumeOff", "volumeHigh"], row, on)
      case "trackList.ghost":
        return buttonWith(["layers"], row, on)
      case "trackList.channel":
        return [...row.querySelectorAll("*")].find((e) =>
          /^CH \d+$/.test(ownText(e)),
        )
      default:
        return null
    }
  }

  const findText = (name: string, index: number | undefined): Element => {
    const all = withText(name)
    if (all.length > 0 && !all.some(isOnTop)) {
      // in a list that is longer than its box
      all[0].scrollIntoView({ block: "nearest" })
    }
    const reachable = all.filter(isOnTop)
    if (all.length > 0 && reachable.length === 0) {
      throw new Error(`"${name}" is covered by something else on the screen`)
    }
    if (index === undefined && reachable.length > 1) {
      throw new Error(
        `"${name}" is on the screen ${reachable.length} times, say which one with "index"`,
      )
    }
    return reachable[(index ?? 1) - 1] ?? fail(`"${name}"`)
  }

  const findElement = (query: ElementQuery): Element => {
    const element = ((): Element | null | undefined => {
      switch (query.on) {
        case "text":
          return findText(query.at.name, query.at.index)
        case "field":
          return findField(query.at.name, query.at.index)
        case "eventList":
          return findCell(query.at.row, query.at.column)
        case "cloudFile.menu": {
          const row = findText(query.at.name, query.at.index).parentElement
            ?.parentElement
          return iconsIn("dots", row ?? document)[0]?.parentElement
        }
        case "settings.remove": {
          let row = findText(query.at.name, query.at.index).parentElement
          while (row !== null && row.querySelector("button svg") === null) {
            row = row.parentElement
          }
          return row?.querySelector("button svg")?.closest("button")
        }
        case "shareButton":
          return document
            .querySelector(
              (SHARE_COLORS[query.at.service] ?? [])
                .map((color) => `button svg [fill="${color}"]`)
                .join(),
            )
            ?.closest("button")
        case "colorPicker":
          return [...(topDialog()?.querySelectorAll("*") ?? [])].filter(
            (e) =>
              e.childNodes.length === 0 &&
              !(e instanceof SVGElement) &&
              getComputedStyle(e).backgroundColor !== "rgba(0, 0, 0, 0)",
          )[query.at.index - 1]
        default:
          return "at" in query
            ? findInTrackRow(query.on, query.at.trackIndex)
            : findWidget(query.on)
      }
    })()
    return element ?? fail(query.on)
  }

  const readValue = (element: Element): string | number | boolean => {
    if (element instanceof HTMLInputElement && element.type === "checkbox") {
      return element.checked
    }
    if (
      element instanceof HTMLInputElement ||
      element instanceof HTMLTextAreaElement
    ) {
      return element.value
    }
    if (element instanceof HTMLSelectElement) {
      return normalize(element.selectedOptions[0]?.text ?? "")
    }
    if (element.getAttribute("role") === "slider") {
      return Number(element.getAttribute("aria-valuenow"))
    }
    if (element.getAttribute("role") === "checkbox") {
      return element.getAttribute("aria-checked") === "true"
    }
    if (element.matches("[data-radio-button]")) {
      return element.querySelector("svg") !== null
    }
    if (element.id === "button-play") {
      return iconsIn("pause", element).length > 0
    }
    if (element.matches(".checked, .active")) {
      return true
    }
    const text = normalize(element.textContent ?? "")
    const state = element.closest("[data-selected], [data-active]")
    if (state !== null && (state === element || text !== "")) {
      return (
        (state.getAttribute("data-selected") ??
          state.getAttribute("data-active")) === "true"
      )
    }
    return text
  }

  // The tools for drawing curves are only underlined.
  const isUnderlined = (element: Element) => {
    const button =
      element.previousElementSibling === null ? element.parentElement : null
    return [element, button].some(
      (e) =>
        e?.matches("button, div") &&
        getComputedStyle(e).borderBottomStyle === "solid" &&
        getComputedStyle(e).borderBottomColor !== "rgba(0, 0, 0, 0)",
    )
  }

  const CURVE_TOOLS = ["control.pencil", "control.line", "control.curve"]

  // Text needs a rule of its own: a tab is selected or not, but a track name
  // inside a selected row is still a name.
  const readElement = (
    query: ElementQuery,
    found: Element,
  ): string | number | boolean => {
    // the label of a check box or a radio button stands for it
    const element =
      (query.on === "text" &&
        (found
          .closest("label")
          ?.querySelector("input[type=checkbox], [role=checkbox]") ??
          found.parentElement?.parentElement?.querySelector(
            ":scope > div > [data-radio-button]",
          ))) ||
      found
    return CURVE_TOOLS.includes(query.on)
      ? isUnderlined(element)
      : query.on === "trackList.channel" ||
          query.on === "transport.position" ||
          query.on === "toolbar.instrument" ||
          query.on === "toolbar.trackName" ||
          query.on === "toolbar.quantizeValue"
        ? element instanceof HTMLInputElement
          ? element.value
          : normalize(element.textContent ?? "")
        : readValue(element)
  }

  const find = (query: ElementQuery): FoundElement => {
    const element = findElement(query)
    if (element.getAttribute("role") === "slider") {
      const track = element.parentElement?.parentElement ?? element
      return {
        rect: toRect(track),
        value: readValue(element),
        range: {
          min: Number(element.getAttribute("aria-valuemin")),
          max: Number(element.getAttribute("aria-valuemax")),
        },
      }
    }
    return {
      rect: toRect(element),
      value: readElement(query, element),
      range: null,
    }
  }

  // The ruler writes the numbers of the bars and marks the loop on a canvas,
  // so it is read by listening to what is drawn.
  type Ruler = {
    bars: { bar: number; x: number }[]
    loop: { begin: number | null; end: number | null }
    scroll: number
  }
  const FLAG_SIZE = 8
  const rulers = new WeakMap<HTMLCanvasElement, Ruler>()
  const context = CanvasRenderingContext2D.prototype
  const { clearRect, translate, fillText, moveTo, lineTo } = context

  context.clearRect = function (...args) {
    if (this.canvas.height === 32) {
      rulers.set(this.canvas, {
        bars: [],
        loop: { begin: null, end: null },
        scroll: 0,
      })
    }
    clearRect.apply(this, args)
  }
  context.translate = function (x, y) {
    const ruler = rulers.get(this.canvas)
    if (ruler !== undefined) {
      ruler.scroll = 0.5 - x
    }
    translate.call(this, x, y)
  }
  context.fillText = function (text, x, y, ...rest) {
    if (/^\d+$/.test(text)) {
      rulers.get(this.canvas)?.bars.push({ bar: Number(text), x: x - 2 })
    }
    fillText.call(this, text, x, y, ...rest)
  }
  let lastMove = { x: 0, y: 0 }
  context.moveTo = function (x, y) {
    lastMove = { x, y }
    moveTo.call(this, x, y)
  }
  context.lineTo = function (x, y) {
    const ruler = rulers.get(this.canvas)
    if (ruler !== undefined && y === 0 && lastMove.y === 0) {
      if (x === lastMove.x + FLAG_SIZE) {
        ruler.loop.begin = lastMove.x
      } else if (x === lastMove.x - FLAG_SIZE) {
        ruler.loop.end = lastMove.x
      }
    }
    lineTo.call(this, x, y)
  }

  const readRuler = () => {
    const canvas = [...document.querySelectorAll("canvas")].find(
      (c) => rulers.has(c) && isShown(c),
    )
    return canvas === undefined ? null : (rulers.get(canvas) ?? null)
  }

  const readControlTab = () => {
    const bar = withText("Velocity")
      .map((e) => e.closest("[data-selected]"))
      .find((e) => e !== null)?.parentElement
    return normalize(
      bar?.querySelector("[data-selected=true]")?.textContent ?? "",
    )
  }

  const readTrackName = () => {
    // on a phone, the button for the track list shows the name
    const element =
      trackNameElement() ??
      document.querySelector('[data-toolbar-action="trackList"]')
    return element instanceof HTMLInputElement
      ? null
      : (element?.textContent ?? null)
  }

  window.__screen = {
    measure: () => ({
      canvases: [...document.querySelectorAll("canvas")].map(toRect),
      selectables: [
        ...document.querySelectorAll(
          "[data-selected]:not([data-toolbar-action])",
        ),
      ].map(toRect),
      ruler: readRuler(),
      controlTab: readControlTab(),
      editedTrackName: readTrackName(),
    }),
    find,
    readValue: (query) => {
      try {
        return find(query).value
      } catch {
        return null
      }
    },
    isVisible: (text) => withText(text).some(isOnTop),
    readDialog: () => {
      const dialog = topDialog()
      if (dialog === null) {
        return null
      }
      // the store version does not connect a dialog with its title
      const [first] = dialog.children
      const title =
        document.getElementById(dialog.getAttribute("aria-labelledby") ?? "") ??
        (first?.querySelector("button, input, select") === null ? first : null)
      return normalize(title?.textContent ?? "")
    },
    readMenu: () =>
      [...document.querySelectorAll("li")]
        .filter((e) => isShown(e) && e.getAttribute("data-disabled") !== "true")
        .map((e) => ownText(e)),
    readEventList: () =>
      (readEventRows()?.rows ?? []).map((row) =>
        // The column Number is left out, so that logs fit versions without it
        [...row.children]
          .filter((_, i, { length }) => length === 4 || i !== 2)
          .map(
            (cell) =>
              cell.querySelector("input")?.value ??
              normalize(cell.textContent ?? ""),
          ),
      ),
    readCloudFiles: () =>
      iconsIn("dots", topDialog() ?? document).map((svg) =>
        normalize(
          svg.parentElement?.parentElement?.parentElement?.firstElementChild
            ?.textContent ?? "",
        ),
      ),
    readEverything: () => {
      const visible = [...document.body.querySelectorAll("*")].filter(
        (e) => !e.matches("script, style, option, svg, svg *") && isShown(e),
      )
      const describe = (e: Element) =>
        normalize(e.textContent ?? "").slice(0, 40)
      return {
        texts: visible.map(ownText).filter((text) => text !== ""),
        marks: visible.flatMap((e) =>
          ["data-selected", "data-active", "data-disabled"]
            .filter((name) => e.getAttribute(name) === "true")
            .map((name) => `${name} ${describe(e)}`),
        ),
        fields: visible.filter((e) => e.matches(FIELDS)).map(readValue),
        buttons: [
          ...(topDialog()?.querySelectorAll("button, label, [role=tab]") ?? []),
        ]
          .filter(isShown)
          .map(describe)
          .filter((text) => text !== ""),
      }
    },
  }
}
