import styled from "@emotion/styled"
import type { FC } from "react"
import { Localized, useLocalization } from "../../../localize/useLocalization"

// The SoundFont of the settings, or the registry
export type InstrumentSource = "soundfont" | "sf1"

const List = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  border-bottom: 1px solid var(--color-divider);
`

const Tab = styled.button`
  padding: 0.25rem 0 0.5rem;
  border: none;
  border-bottom: 2px solid transparent;
  background: none;
  color: var(--color-text-secondary);
  font: inherit;
  font-size: 0.9rem;
  cursor: pointer;

  &:hover {
    color: var(--color-text);
  }

  &[aria-pressed="true"] {
    color: var(--color-text);
    border-color: var(--color-theme);
  }
`

export const SourceTabs: FC<{
  source: InstrumentSource
  onChange: (source: InstrumentSource) => void
}> = ({ source, onChange }) => (
  <List role="group" aria-label={useLocalization()["instrument-source"]}>
    <Tab
      type="button"
      aria-pressed={source === "soundfont"}
      onClick={() => onChange("soundfont")}
    >
      <Localized name="soundfont" />
    </Tab>
    <Tab
      type="button"
      aria-pressed={source === "sf1"}
      onClick={() => onChange("sf1")}
    >
      sf1 (soundfont.one)
    </Tab>
  </List>
)
