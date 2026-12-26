import styled from "@emotion/styled"
import { TextField } from "@signal-app/ui"
import type { FC } from "react"
import {
  type LocalizationKey,
  Localized,
  useLocalization,
} from "../../../localize/useLocalization"

/** Takes the place of a list that has nothing to show */
export const Message = styled.div`
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  padding: 1rem;
  text-align: center;
  font-size: 0.9rem;
  color: var(--color-text-secondary);
  background-color: var(--color-background-dark);
  border: 1px solid var(--color-divider);
`

export const NoResults: FC = () => (
  <Message>
    <Localized name="no-results" />
  </Message>
)

const StyledTextField = styled(TextField)`
  height: 2rem;
  padding: 0 0.75rem;
  font-size: 0.9rem;
  width: 100%;
  flex-shrink: 0;
`

export const SearchField: FC<{
  name: LocalizationKey
  value: string
  onChange: (value: string) => void
}> = ({ name, value, onChange }) => {
  const label = useLocalization()[name]
  return (
    <StyledTextField
      type="search"
      placeholder={label}
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.currentTarget.value)}
    />
  )
}
