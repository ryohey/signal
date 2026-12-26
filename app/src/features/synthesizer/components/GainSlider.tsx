import styled from "@emotion/styled"
import { Label, Slider } from "@signal-app/ui"
import type { FC } from "react"
import {
  type LocalizationKey,
  Localized,
} from "../../../localize/useLocalization"
import {
  maxGain,
  type SynthesizerParameters,
} from "../../../services/synthesizerSettings"
import { useSynthesizerParameter } from "../hooks/useSynthesizerSettings"

export type GainKey = keyof Pick<
  SynthesizerParameters,
  "gain" | "reverbGain" | "chorusGain" | "gsDelayGain" | "xgVariationGain"
>

const SliderRow = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`

const SliderValue = styled.span`
  min-width: 3rem;
  text-align: right;
  color: var(--color-text);
`

export const GainSlider: FC<{ parameter: GainKey; name: LocalizationKey }> = ({
  parameter,
  name,
}) => {
  const { value, preview, save } = useSynthesizerParameter(parameter)
  const percent = Math.round(value * 100)
  return (
    <Label>
      <Localized name={name} />
      <SliderRow>
        <Slider
          value={percent}
          onChange={(value) => preview(value / 100)}
          onValueCommit={save}
          min={0}
          max={maxGain * 100}
          step={1}
        />
        <SliderValue>{`${percent}%`}</SliderValue>
      </SliderRow>
    </Label>
  )
}
