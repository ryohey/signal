import type { LyricItem } from "@signal-app/lyrics-editor"
import type { TickTransform } from "../../../entities/transform/TickTransform"

// Text goes on over the next note rather than being narrower than this
const MIN_TEXT_WIDTH = 48

// The last lyric has no next note that limits it
const LAST_TEXT_WIDTH = 240

export interface LyricLayout {
  item: LyricItem
  x: number
  width: number
}

export const layoutLyric = (
  item: LyricItem,
  transform: TickTransform,
): LyricLayout => {
  const x = transform.getX(item.tick)
  const space =
    item.nextTick === undefined
      ? LAST_TEXT_WIDTH
      : transform.getX(item.nextTick) - x
  return {
    item,
    x,
    // Without a text, a wider cell would only cover the next one
    width: item.text === "" ? space : Math.max(space, MIN_TEXT_WIDTH),
  }
}

export const isLyricVisible = (
  { x, width }: LyricLayout,
  scrollLeft: number,
  canvasWidth: number,
) => x + width > scrollLeft && x < scrollLeft + canvasWidth
