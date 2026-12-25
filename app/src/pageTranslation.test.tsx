import { act, cleanup, render } from "@testing-library/react"
import { installTranslationResilience } from "translation-resilience"
import { translateSubtree } from "translation-resilience/simulator"
import { afterEach, beforeEach, describe, expect, it } from "vitest"

const nextTask = () => new Promise((resolve) => setTimeout(resolve))

// What Chrome does: it marks the document first and replaces the texts later
const translatePage = async () => {
  document.documentElement.classList.add("translated-ltr")
  await act(nextTask)
  translateSubtree(document.body, (text) => `[${text}]`)
  await act(nextTask)
}

// React only keeps a text node when the text has a sibling
const TrackName = ({ isRhythmTrack }: { isRhythmTrack: boolean }) => (
  <div>
    <hr />
    {isRhythmTrack ? <b>Drum Kit</b> : "Piano"}
  </div>
)

const Position = ({ beat }: { beat: number }) => (
  <div>
    <hr />
    {`beat ${beat}`}
  </div>
)

describe("page translated by the browser", () => {
  let uninstall = () => {}

  beforeEach(() => {
    uninstall = installTranslationResilience()
  })

  afterEach(() => {
    cleanup()
    uninstall()
    document.documentElement.classList.remove("translated-ltr")
  })

  it("survives the removal of a translated text", async () => {
    const { container, rerender } = render(<TrackName isRhythmTrack={false} />)
    await translatePage()
    expect(container.textContent).toBe("[Piano]")

    rerender(<TrackName isRhythmTrack={true} />)
    expect(container.textContent).toBe("Drum Kit")
  })

  it("keeps updating a translated text", async () => {
    const { container, rerender } = render(<Position beat={1} />)
    await translatePage()

    rerender(<Position beat={2} />)
    expect(container.textContent).toBe("beat 2")
  })
})
