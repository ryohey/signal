import styled from "@emotion/styled"
import {
  type InstrumentReference,
  instrumentsForTrack,
  type SF1Instrument,
  type SF1SoundFont,
  searchInstruments,
} from "@signal-app/sf1"
import { CircularProgress } from "@signal-app/ui"
import PlayArrowIcon from "mdi-react/PlayArrowIcon"
import StopIcon from "mdi-react/StopIcon"
import { type FC, useState } from "react"
import { SelectBox } from "../../../components/ui/SelectBox"
import { getFallbackProgram } from "../entities/fallbackProgram"
import { createReference, getInstrumentTitle } from "../entities/reference"
import {
  type InstrumentPreview,
  useInstrumentPreview,
} from "../hooks/useInstrumentPreview"
import { NoResults, SearchField } from "./parts"

// Shorter lists fit without scrolling
const MIN_INSTRUMENTS_TO_SEARCH = 10

const Row = styled.span`
  display: flex;
  align-items: center;
  gap: 0.4rem;

  /* The icons and the spinner have the same size, so the name stays in place */
  svg {
    flex-shrink: 0;
    width: 1rem !important;
    height: 1rem !important;
  }
`

const Name = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
`

const PreviewIcon: FC<{ preview: InstrumentPreview | null }> = ({
  preview,
}) => {
  if (preview === null) {
    return <PlayArrowIcon />
  }
  return preview.isPlaying ? <StopIcon /> : <CircularProgress size="1rem" />
}

export interface SF1InstrumentListProps {
  soundFont: SF1SoundFont
  // All of the SoundFont
  instruments: readonly SF1Instrument[]
  selectedReference: InstrumentReference | undefined
  isRhythmTrack: boolean
  onSelect: (
    reference: InstrumentReference,
    fallbackProgram: number | undefined,
  ) => void
}

/** Picks an instrument of one SoundFont, which also plays it */
export const SF1InstrumentList: FC<SF1InstrumentListProps> = ({
  soundFont,
  instruments,
  selectedReference,
  isRhythmTrack,
  onSelect,
}) => {
  const [query, setQuery] = useState("")
  const { preview, play, stop } = useInstrumentPreview()
  const fitting = instrumentsForTrack(instruments, isRhythmTrack)
  const visible = searchInstruments(fitting, query)

  const handleSelect = (instrument: SF1Instrument) => {
    if (preview?.sha256 === instrument.sha256) {
      stop()
      return
    }
    const reference = createReference(instrument, instruments, soundFont)
    onSelect(
      reference,
      getFallbackProgram(
        instrument,
        instruments,
        soundFont.name,
        isRhythmTrack,
      ),
    )
    play(reference, instrument.file, isRhythmTrack)
  }

  return (
    <>
      {fitting.length >= MIN_INSTRUMENTS_TO_SEARCH && (
        <SearchField
          name="search-instruments"
          value={query}
          onChange={setQuery}
        />
      )}
      {visible.length === 0 ? (
        <NoResults />
      ) : (
        <SelectBox
          items={visible.map((instrument) => ({
            value: instrument.sha256,
            label: (
              <Row>
                <PreviewIcon
                  preview={
                    preview?.sha256 === instrument.sha256 ? preview : null
                  }
                />
                <Name>
                  {getInstrumentTitle(instrument, instruments, soundFont)}
                </Name>
              </Row>
            ),
          }))}
          selectedValue={selectedReference?.sha256}
          onChange={(sha256) => {
            const instrument = visible.find((i) => i.sha256 === sha256)
            if (instrument) {
              handleSelect(instrument)
            }
          }}
        />
      )}
    </>
  )
}
