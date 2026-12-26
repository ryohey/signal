import { render } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import {
  DrumKitCategoryName,
  FancyCategoryName,
} from "../features/instrument-browser/components/CategoryName"
import { Localized } from "./useLocalization"

// What the page translation of browsers does: every text node is replaced by
// an element with the translated text
const translatePage = () => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  const texts: Text[] = []
  while (walker.nextNode()) {
    texts.push(walker.currentNode as Text)
  }
  for (const text of texts) {
    if (text.data.trim() !== "") {
      const translated = document.createElement("font")
      translated.textContent = `[${text.data}]`
      text.replaceWith(translated)
    }
  }
}

describe("page translated by the browser", () => {
  it("can remove a translated text", () => {
    const Example = ({ isShown }: { isShown: boolean }) => (
      <div>
        {isShown && <Localized name="file" />}
        <hr />
      </div>
    )
    const { container, rerender } = render(<Example isShown={true} />)
    translatePage()
    expect(container.textContent).toBe("[File]")

    rerender(<Example isShown={false} />)
    expect(container.textContent).toBe("")
  })

  it("can update a translated text", () => {
    const { container, rerender } = render(
      <FancyCategoryName programNumber={0} />,
    )
    translatePage()

    rerender(<FancyCategoryName programNumber={24} />)
    expect(container.textContent?.trim()).toBe("Guitar")
  })

  it("can switch the instrument browser to drum kits", () => {
    const Example = ({ isRhythmTrack }: { isRhythmTrack: boolean }) => (
      <div>
        {isRhythmTrack ? (
          <DrumKitCategoryName />
        ) : (
          <FancyCategoryName programNumber={0} />
        )}
      </div>
    )
    const { container, rerender } = render(<Example isRhythmTrack={false} />)
    translatePage()

    rerender(<Example isRhythmTrack={true} />)
    expect(container.textContent?.trim()).toBe("Drum Kits")
  })
})
