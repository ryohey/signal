import "@testing-library/jest-dom/vitest"
import { beforeAll } from "vitest"

// jsdom has no Web Audio. services.ts creates an AudioContext on import.
globalThis.AudioContext ??= class {} as unknown as typeof AudioContext

// jsdom has no media queries. Tests run at the size of a desktop.
globalThis.matchMedia ??= ((query: string) =>
  Object.assign(new EventTarget(), {
    matches: false,
    media: query,
  })) as unknown as typeof matchMedia

beforeAll(() => {
  // Mock navigator.language
  Object.defineProperty(globalThis.navigator, "language", {
    value: "en",
    writable: true,
  })

  // Mock location
  Object.defineProperty(globalThis, "location", {
    value: {
      href: "https://signalmidi.app/",
    },
    writable: true,
  })
})
