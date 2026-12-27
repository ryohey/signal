import { css } from "@emotion/react"
import type { LyricItem } from "@signal-app/lyrics-editor"
import { memo } from "react"

const cellStyle = css`
  position: absolute;
  top: 0;
  height: 100%;
  box-sizing: border-box;
  padding: 0.25rem 0.125rem 0 0.25rem;
  border-left: 1px solid var(--color-divider);
  overflow: hidden;
  font-size: 0.8125rem;
  line-height: 1.35;
  color: var(--color-text);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  cursor: text;
  user-select: none;

  &[data-filled="true"] {
    border-color: var(--color-theme);
  }

  &:hover {
    background: var(--color-highlight);
  }
`

export interface LyricCellProps {
  item: LyricItem
  x: number
  width: number
  onClick: (item: LyricItem) => void
}

// memo, because the list renders again while scrolling
export const LyricCell = memo(({ item, x, width, onClick }: LyricCellProps) => (
  <div
    css={cellStyle}
    style={{ left: x, width }}
    title={item.text}
    data-testid="lyric"
    data-tick={item.tick}
    data-filled={item.text !== ""}
    onClick={() => onClick(item)}
  >
    {item.text}
  </div>
))
