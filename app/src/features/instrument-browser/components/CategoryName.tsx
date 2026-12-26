import styled from "@emotion/styled"
import type { FC } from "react"
import {
  getInstrumentCategory,
  InstrumentIcon,
} from "../../../components/InstrumentIcon"
import { Localized } from "../../../localize/useLocalization"

const Label = styled.span`
  display: flex;
  align-items: center;
  height: 100%;
  gap: 0.5rem;
`

const Name = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
`

export const CategoryName: FC<{
  programNumber: number
  isRhythmTrack?: boolean
}> = ({ programNumber, isRhythmTrack = false }) => {
  const category = getInstrumentCategory(programNumber, isRhythmTrack)
  return (
    <Label>
      <InstrumentIcon
        programNumber={programNumber}
        isRhythmTrack={isRhythmTrack}
      />
      <Name>{category && <Localized name={category.name} />}</Name>
    </Label>
  )
}
