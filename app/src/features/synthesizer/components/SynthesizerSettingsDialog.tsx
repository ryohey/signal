import styled from "@emotion/styled"
import { type InterpolationType, InterpolationTypes } from "@signal-app/player"
import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Label,
  Select,
  TextField,
} from "@signal-app/ui"
import type { FC } from "react"
import {
  type LocalizationKey,
  Localized,
  useLocalization,
} from "../../../localize/useLocalization"
import {
  maxVoiceCap,
  type SynthesizerParameters,
  sampleRates,
} from "../../../services/synthesizerSettings"
import {
  useSynthesizerParameter,
  useSynthesizerSettings,
} from "../hooks/useSynthesizerSettings"
import { GainSlider } from "./GainSlider"

// sinc128 is left out because it is too slow for real time playback
const interpolationItems: {
  type: InterpolationType
  name: LocalizationKey
}[] = [
  { type: InterpolationTypes.nearestNeighbor, name: "interpolation-nearest" },
  { type: InterpolationTypes.linear, name: "interpolation-linear" },
  { type: InterpolationTypes.hermite, name: "interpolation-hermite" },
  { type: InterpolationTypes.sinc32, name: "interpolation-sinc" },
]

type SwitchKey = keyof Pick<
  SynthesizerParameters,
  "monophonicRetrigger" | "customVibrato" | "pitchBasedKeyShift"
>

const switches: { key: SwitchKey; name: LocalizationKey }[] = [
  { key: "monophonicRetrigger", name: "monophonic-retrigger" },
  { key: "customVibrato", name: "custom-vibrato" },
  { key: "pitchBasedKeyShift", name: "pitch-based-key-shift" },
]

const Column = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`

const SectionTitle = styled.div`
  font-weight: bold;
  margin-top: 0.5rem;
`

const SampleRateSelect: FC = () => {
  const { sampleRate, setSampleRate } = useSynthesizerSettings()
  const localized = useLocalization()
  return (
    <Label>
      <Localized name="sample-rate" />
      <Select
        value={sampleRate.chosen ?? "default"}
        onChange={(e) =>
          setSampleRate(
            e.target.value === "default" ? null : Number(e.target.value),
          )
        }
        style={{ marginTop: "0.5rem" }}
      >
        <option value="default">
          {/* The current rate is the device rate only when nothing is chosen */}
          {sampleRate.chosen === null
            ? `${localized["sample-rate-default"]} (${sampleRate.current} Hz)`
            : localized["sample-rate-default"]}
        </option>
        {sampleRates.map((rate) => (
          <option key={rate} value={rate}>
            {`${rate} Hz`}
          </option>
        ))}
      </Select>
    </Label>
  )
}

const InterpolationSelect: FC = () => {
  const { value, set } = useSynthesizerParameter("interpolationType")
  const localized = useLocalization()
  return (
    <Label>
      <Localized name="interpolation" />
      <Select
        value={value}
        onChange={(e) => set(Number(e.target.value) as InterpolationType)}
        style={{ marginTop: "0.5rem" }}
      >
        {interpolationItems.map((item) => (
          <option key={item.type} value={item.type}>
            {localized[item.name]}
          </option>
        ))}
      </Select>
    </Label>
  )
}

const VoiceCapField: FC = () => {
  const { value: voiceCap, set } = useSynthesizerParameter("voiceCap")
  return (
    <Label>
      <Localized name="voice-cap" />
      {/* Committed on blur so the field can be cleared while typing. The key
          resets it when the value changes elsewhere, like the reset button.
          Intentional: closing the dialog with Escape drops a typed value,
          since unmounting doesn't blur. Escape reads as cancel anyway */}
      <TextField
        key={voiceCap}
        type="number"
        min={1}
        max={maxVoiceCap}
        defaultValue={voiceCap}
        onBlur={(e) => {
          const value = Math.round(Number(e.currentTarget.value))
          const isValid = value >= 1 && value <= maxVoiceCap
          if (isValid) {
            set(value)
          }
          // Show what is actually used, the key alone doesn't reset the field
          // when the rounded value equals the current one
          e.currentTarget.value = (isValid ? value : voiceCap).toString()
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.currentTarget.blur()
          }
        }}
        style={{ marginTop: "0.5rem", width: "100%" }}
      />
    </Label>
  )
}

const ParameterCheckbox: FC<{
  parameter: SwitchKey
  name: LocalizationKey
}> = ({ parameter, name }) => {
  const { value, set } = useSynthesizerParameter(parameter)
  return (
    <Checkbox
      checked={value}
      onCheckedChange={(checked) => set(checked === true)}
      label={<Localized name={name} />}
    />
  )
}

const ResetButton: FC = () => {
  const { resetAdvancedParameters } = useSynthesizerSettings()
  return (
    <Button
      onClick={resetAdvancedParameters}
      style={{ alignSelf: "flex-start" }}
    >
      <Localized name="reset" />
    </Button>
  )
}

export const SynthesizerSettingsDialog: FC<{
  open: boolean
  onClose: () => void
}> = ({ open, onClose }) => {
  return (
    <Dialog
      open={open}
      onOpenChange={onClose}
      style={{ width: "26rem" }}
      aria-describedby={undefined}
    >
      <DialogTitle>
        <Localized name="synthesizer-advanced-settings" />
      </DialogTitle>
      <DialogContent>
        <Column>
          <SampleRateSelect />
          <GainSlider parameter="gain" name="master-volume" />
          <InterpolationSelect />
          <VoiceCapField />
          <SectionTitle>
            <Localized name="behavior" />
          </SectionTitle>
          {switches.map((item) => (
            <ParameterCheckbox
              key={item.key}
              parameter={item.key}
              name={item.name}
            />
          ))}
          <ResetButton />
        </Column>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          <Localized name="close" />
        </Button>
      </DialogActions>
    </Dialog>
  )
}
