import { css } from "@emotion/react"
import Add from "mdi-react/AddIcon"
import type { FC } from "react"
import { Localized } from "../../../localize/useLocalization"
import { useAddTrack } from "../hooks/useAddTrack"

const wrapperStyle = css`
  display: flex;
  padding: 0.5rem 1rem;
  align-items: center;
  justify-content: center;
  color: var(--color-text-secondary);
  border-radius: 0.5rem;
  margin: 0.5rem;

  &:hover {
    background: var(--color-highlight);
  }
`

export const AddTrackButton: FC = () => {
  const addTrack = useAddTrack()

  return (
    <div css={wrapperStyle} onClick={addTrack}>
      <Add
        style={{ minWidth: "auto", marginRight: "0.5em", color: "inherit" }}
      />
      <div style={{ fontSize: "0.875rem" }}>
        <Localized name="add-track" />
      </div>
    </div>
  )
}
