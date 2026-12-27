import { css } from "@emotion/react"
import type { Patch } from "@signal-app/core"
import { Tooltip } from "@signal-app/ui"
import AlertIcon from "mdi-react/AlertIcon"
import type { FC } from "react"
import { Localized } from "../../../localize/useLocalization"
import { useLoadedSoundFont } from "../../soundfont/hooks/useSoundFont"
import { InstrumentName } from "../../track-list/components/InstrumentName"

const warningIconStyle = css`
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
  patch,
  isRhythmTrack,
  bankNumber,
}) => {
  const soundFont = useLoadedSoundFont()
  const substitute =
    soundFont === null || soundFont.hasPreset(patch, isRhythmTrack)
      ? undefined
      : soundFont.selectPreset(patch, isRhythmTrack)

  return (
    <span style={{ display: "flex", alignItems: "center" }}>
      {bankNumber !== undefined && (
        <span
          style={{
            flexShrink: 0,
            minWidth: "2rem",
            color: "var(--color-text-secondary)",
          }}
        >
          {bankNumber}
        </span>
      )}
      <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>
        <InstrumentName
          {...patch}
          isRhythmTrack={isRhythmTrack}
          localized={bankNumber === undefined}
        />
      </span>
      {substitute !== undefined && (
        <Tooltip
          delayDuration={200}
          title={
            <div style={{ maxWidth: "16rem" }}>
              <Localized name="instrument-not-in-soundfont" />{" "}
              <InstrumentName
                programNumber={substitute.programNumber}
                bankMSB={substitute.bankMSB}
                bankLSB={substitute.bankLSB}
                isRhythmTrack={substitute.isDrum}
                localized={bankNumber === undefined}
              />
            </div>
          }
        >
          <span css={warningIconStyle} data-testid="instrument-warning">
            <AlertIcon />
          </span>
        </Tooltip>
      )}
    </span>
  )
}
