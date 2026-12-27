import { css } from "@emotion/react"
import { Button, DialogContent, DialogSectionTitle } from "@signal-app/ui"
import { type FC, useState } from "react"
import {
  type LocalizationKey,
  Localized,
} from "../../../localize/useLocalization"
import { type GainKey, GainSlider } from "./GainSlider"
import { SynthesizerSettingsDialog } from "./SynthesizerSettingsDialog"

const effectGains: { key: GainKey; name: LocalizationKey }[] = [
  { key: "reverbGain", name: "reverb" },
  { key: "chorusGain", name: "chorus" },
  { key: "gsDelayGain", name: "delay" },
  { key: "xgVariationGain", name: "variation" },
]

const linkButtonStyle = css`
  align-self: flex-start;
  padding: 0;
  color: var(--color-text-secondary);
  text-decoration: underline;

  &:hover,
  &:active {
    background: transparent;
    color: var(--color-text);
  }

  &:focus-visible {
    outline: 1px solid var(--color-text);
    outline-offset: 0.2rem;
  }
`

const AdvancedSettingsLink: FC = () => {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button css={linkButtonStyle} type="button" onClick={() => setOpen(true)}>
        <Localized name="synthesizer-advanced-settings" />
      </Button>
      <SynthesizerSettingsDialog open={open} onClose={() => setOpen(false)} />
    </>
  )
}

export const EffectsSettingsView: FC = () => {
  return (
    <>
      <DialogSectionTitle>
        <Localized name="effects" />
      </DialogSectionTitle>
      <DialogContent>
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {effectGains.map((item) => (
            <GainSlider key={item.key} parameter={item.key} name={item.name} />
          ))}
          <AdvancedSettingsLink />
        </div>
      </DialogContent>
    </>
  )
}
