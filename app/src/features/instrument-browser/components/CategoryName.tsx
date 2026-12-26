import styled from "@emotion/styled"
import type { FC } from "react"
import { InstrumentIcon } from "../../../components/InstrumentIcon"
import { Localized } from "../../../localize/useLocalization"
import { getCategoryIndex } from "../../../midi/GM"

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

const CategoryName: FC<{ programNumber: number }> = ({ programNumber }) => {
  switch (getCategoryIndex(programNumber)) {
    case 0:
      return <Localized name="Piano" />
    case 1:
      return <Localized name="Chromatic Percussion" />
    case 2:
      return <Localized name="Organ" />
    case 3:
      return <Localized name="Guitar" />
    case 4:
      return <Localized name="Bass" />
    case 5:
      return <Localized name="Strings" />
    case 6:
      return <Localized name="Ensemble" />
    case 7:
      return <Localized name="Brass" />
    case 8:
      return <Localized name="Reed" />
    case 9:
      return <Localized name="Pipe" />
    case 10:
      return <Localized name="Synth Lead" />
    case 11:
      return <Localized name="Synth Pad" />
    case 12:
      return <Localized name="Synth Effects" />
    case 13:
      return <Localized name="Ethnic" />
    case 14:
      return <Localized name="Percussive" />
    case 15:
      return <Localized name="Sound Effects" />
  }
  return <></>
}

export const FancyCategoryName: FC<{ programNumber: number }> = ({
  programNumber,
}) => {
  return (
    <Label>
      <InstrumentIcon programNumber={programNumber} />
      <Name>
        <CategoryName programNumber={programNumber} />
      </Name>
    </Label>
  )
}

export const DrumKitCategoryName: FC = () => {
  return (
    <Label>
      <InstrumentIcon isRhythmTrack />
      <Name>
        <Localized name="Drum Kits" />
      </Name>
    </Label>
  )
}
