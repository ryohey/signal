import styled from "@emotion/styled"
import { Button, DialogContent, DialogSectionTitle } from "@signal-app/ui"
import { type FC, useCallback, useState } from "react"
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

const Column = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`

const LinkButton = styled(Button)`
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
  const onClose = useCallback(() => setOpen(false), [])
  return (
    <>
      <LinkButton type="button" onClick={() => setOpen(true)}>
        <Localized name="synthesizer-advanced-settings" />
      </LinkButton>
      <SynthesizerSettingsDialog open={open} onClose={onClose} />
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
        <Column>
          {effectGains.map((item) => (
            <GainSlider key={item.key} parameter={item.key} name={item.name} />
          ))}
          <AdvancedSettingsLink />
        </Column>
      </DialogContent>
    </>
  )
}
