import styled from "@emotion/styled"
import type { Patch } from "@signal-app/core"
import { Tooltip } from "@signal-app/ui"
import AlertIcon from "mdi-react/AlertIcon"
import { type FC, useMemo } from "react"
import { Localized } from "../../../localize/useLocalization"
import { useLoadedSoundFont } from "../../soundfont/hooks/useSoundFont"
import { InstrumentName } from "../../track-list/components/InstrumentName"

const Container = styled.span`
  display: flex;
  align-items: center;
`

const BankNumber = styled.span`
  flex-shrink: 0;
  min-width: 2rem;
  color: var(--color-text-secondary);
`

const Name = styled.span`
  overflow: hidden;
  text-overflow: ellipsis;
`

const WarningIcon = styled.span`
  display: inline-flex;
  flex-shrink: 0;
  margin-left: 0.4rem;
  color: var(--color-text-secondary);

  svg {
    width: 1rem;
    height: 1rem;
    fill: currentColor;
  }
`

const TooltipText = styled.div`
  max-width: 16rem;
`

export interface InstrumentLabelProps {
  patch: Patch
  isRhythmTrack: boolean
  // Set in the bank lists, which show the names stored in the SoundFont
  bankNumber?: number
}

/**
 * An instrument in the browser's lists, with a warning when the loaded
 * SoundFont lacks it and another preset plays.
 */
export const InstrumentLabel: FC<InstrumentLabelProps> = ({
  patch: { programNumber, bankMSB, bankLSB },
  isRhythmTrack,
  bankNumber,
}) => {
  const soundFont = useLoadedSoundFont()
  const substitute = useMemo(() => {
    const patch = { programNumber, bankMSB, bankLSB }
    return soundFont === null || soundFont.hasPreset(patch, isRhythmTrack)
      ? undefined
      : soundFont.selectPreset(patch, isRhythmTrack)
  }, [soundFont, programNumber, bankMSB, bankLSB, isRhythmTrack])

  return (
    <Container>
      {bankNumber !== undefined && <BankNumber>{bankNumber}</BankNumber>}
      <Name>
        <InstrumentName
          programNumber={programNumber}
          bankMSB={bankMSB}
          bankLSB={bankLSB}
          isRhythmTrack={isRhythmTrack}
          localized={bankNumber === undefined}
        />
      </Name>
      {substitute !== undefined && (
        <Tooltip
          delayDuration={200}
          title={
            <TooltipText>
              <Localized name="instrument-not-in-soundfont" />{" "}
              <InstrumentName
                programNumber={substitute.programNumber}
                bankMSB={substitute.bankMSB}
                bankLSB={substitute.bankLSB}
                isRhythmTrack={substitute.isDrum}
                localized={bankNumber === undefined}
              />
            </TooltipText>
          }
        >
          <WarningIcon data-testid="instrument-warning">
            <AlertIcon />
          </WarningIcon>
        </Tooltip>
      )}
    </Container>
  )
}
