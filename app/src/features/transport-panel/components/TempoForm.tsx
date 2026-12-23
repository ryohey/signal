import styled from "@emotion/styled"
import type { FC } from "react"
import { NumberInput } from "../../../components/inputs/NumberInput"
import { useHistory } from "../../../hooks/useHistory"
import { useChangeTempo } from "../hooks/useChangeTempo"
import { useCurrentTempo } from "../hooks/useCurrentTempo"

const TempoInput = styled(NumberInput)`
  background: transparent;
  -webkit-appearance: none;
  border: none;
  color: inherit;
  font-size: inherit;
  font-family: inherit;
  width: 5em;
  text-align: center;
  outline: none;
  font-family: var(--font-mono);
  font-size: 1rem;
  padding: 0.3rem 0;

  &::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
`

const TempoWrapper = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid transparent;
  padding-left: 0.75rem;
  border-radius: 0.25rem;

  label {
    font-size: 0.6rem;
    color: var(--color-text-secondary);
  }

  &:focus-within {
    border: 1px solid var(--color-divider);
    background: #ffffff14;
  }
`

export const TempoForm: FC = () => {
  const tempo = useCurrentTempo()
  const changeTempo = useChangeTempo()
  const { pushHistory } = useHistory()

  return (
    <TempoWrapper>
      <label htmlFor="tempo-input">BPM</label>
      <TempoInput
        id="tempo-input"
        min={1}
        max={512}
        value={Math.round(tempo * 100) / 100}
        step={1}
        // What is typed until the field loses focus is one step for undo
        onFocus={pushHistory}
        onChange={changeTempo}
      />
    </TempoWrapper>
  )
}
