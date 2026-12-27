import type { FC } from "react"
import {
  getInstrumentCategory,
  InstrumentIcon,
} from "../../../components/InstrumentIcon"
import { Localized } from "../../../localize/useLocalization"

export const CategoryName: FC<{
  programNumber: number
  isRhythmTrack?: boolean
}> = ({ programNumber, isRhythmTrack = false }) => {
  const category = getInstrumentCategory(programNumber, isRhythmTrack)
  return (
    <span
      style={{
        display: "flex",
        alignItems: "center",
        height: "100%",
        gap: "0.5rem",
      }}
    >
      <InstrumentIcon
        programNumber={programNumber}
        isRhythmTrack={isRhythmTrack}
      />
      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
        {category && <Localized name={category.name} />}
      </span>
    </span>
  )
}
