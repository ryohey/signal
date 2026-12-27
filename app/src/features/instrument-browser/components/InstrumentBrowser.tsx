import { css } from "@emotion/react"
import type { TrackEventOf, TrackId } from "@signal-app/core"
import {
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  DropdownButton,
  Label,
  PrimaryButton,
  VisuallyHidden,
} from "@signal-app/ui"
import type { ProgramChangeEvent } from "midifile-ts"
import type { FC } from "react"
import { Localized } from "../../../localize/useLocalization"
import { useInstrumentBrowser } from "../hooks/useInstrumentBrowser"
import { useShowBank } from "../hooks/useShowBank"
import { CategoryName } from "./CategoryName"
import { InstrumentLabel } from "./InstrumentLabel"
import { SelectBox } from "./SelectBox"

const bankStyle = {
  width: "13rem",
  display: "flex",
  flexDirection: "column",
  overflow: "hidden",
} as const

// The columns shrink on a narrow screen, and the ones for banks scroll in
const columnsStyle = css`
  display: flex;

  @media (max-width: 599px) {
    overflow-x: auto;

    > div {
      min-width: 8rem;
    }
  }
`

const headerStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  height: "1.5rem",
  marginBottom: "0.5rem",
} as const

const textButtonStyle = css`
  height: auto;
  padding: 0;
  color: var(--color-text-secondary);

  &:hover,
  &:active {
    background: transparent;
    color: var(--color-text);
  }

  &:focus-visible {
    outline: 1px solid var(--color-text);
    outline-offset: 0.2rem;
  }
`

export interface InstrumentBrowserProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  trackId: TrackId
  targetEvent?: TrackEventOf<ProgramChangeEvent>
  showInsertButton?: boolean
}

const dialogStyle = { maxWidth: "calc(100vw - 2rem)" }

export const InstrumentBrowser: FC<InstrumentBrowserProps> = ({
  isOpen,
  onOpenChange,
  ...props
}) => (
  <Dialog
    open={isOpen}
    onOpenChange={onOpenChange}
    aria-describedby={undefined}
    // The bank lists make the dialog wider than the default max width
    style={dialogStyle}
  >
    {isOpen && (
      <InstrumentBrowserContent
        {...props}
        onClose={() => onOpenChange(false)}
      />
    )}
  </Dialog>
)

// Mounted only while open, so the draft state starts from the latest track state
const InstrumentBrowserContent: FC<
  Omit<InstrumentBrowserProps, "isOpen" | "onOpenChange"> & {
    onClose: () => void
  }
> = ({ trackId, targetEvent, showInsertButton = false, onClose }) => {
  const {
    patch,
    isRhythmTrack,
    selectedCategoryIndex,
    categoryIndices,
    categoryInstruments,
    bankMSBs,
    bankLSBs,
    choosePatch,
    selectCategory,
    selectInstrument,
    selectBankMSB,
    selectBankLSB,
    changeRhythmTrack,
    applyInstrument,
    insertInstrumentAtCurrentPosition,
    deleteTargetEvent,
  } = useInstrumentBrowser(trackId, targetEvent)
  const [showBank, setShowBank] = useShowBank()

  const categoryOptions = categoryIndices.map((i) => ({
    value: i,
    label: <CategoryName programNumber={i * 8} isRhythmTrack={isRhythmTrack} />,
  }))

  // The instrument list names the program whatever bank is chosen for it
  const instrumentOptions = categoryInstruments.map((p) => ({
    value: p,
    label: (
      <InstrumentLabel patch={choosePatch(p)} isRhythmTrack={isRhythmTrack} />
    ),
  }))

  const bankMSBOptions = bankMSBs.map((bankMSB) => ({
    value: bankMSB,
    label: (
      <InstrumentLabel
        patch={
          bankMSB === patch.bankMSB
            ? patch
            : choosePatch(patch.programNumber, bankMSB)
        }
        isRhythmTrack={isRhythmTrack}
        bankNumber={bankMSB}
      />
    ),
  }))

  const bankLSBOptions = bankLSBs.map((bankLSB) => ({
    value: bankLSB,
    label: (
      <InstrumentLabel
        patch={{ ...patch, bankLSB }}
        isRhythmTrack={isRhythmTrack}
        bankNumber={bankLSB}
      />
    ),
  }))

  const handleClickOK = () => {
    applyInstrument()
    onClose()
  }

  const handleClickInsert = () => {
    insertInstrumentAtCurrentPosition()
    onClose()
  }

  const handleClickDelete = () => {
    deleteTargetEvent()
    onClose()
  }

  return (
    <>
      <VisuallyHidden>
        <DialogTitle>
          <Localized name="select-instrument" />
        </DialogTitle>
      </VisuallyHidden>
      <DialogContent className="InstrumentBrowser">
        <div css={columnsStyle}>
          <div
            style={{ width: "13rem", display: "flex", flexDirection: "column" }}
          >
            <div style={headerStyle}>
              <Label>
                <Localized name="categories" />
              </Label>
            </div>
            <SelectBox
              items={categoryOptions}
              selectedValue={selectedCategoryIndex}
              onChange={selectCategory}
            />
          </div>
          <div
            style={{
              width: "18.5rem",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
            }}
          >
            <div style={headerStyle}>
              <Label>
                <Localized name="instruments" />
              </Label>
              {!showBank && (
                <Button
                  css={textButtonStyle}
                  type="button"
                  onClick={() => setShowBank(true)}
                >
                  <Localized name="show-bank-msb" />
                </Button>
              )}
            </div>
            <SelectBox
              items={instrumentOptions}
              selectedValue={patch.programNumber}
              onChange={selectInstrument}
            />
          </div>
          {showBank && (
            <div style={bankStyle}>
              <div style={headerStyle}>
                <Label>
                  <Localized name="bank-msb" />
                </Label>
                <Button
                  css={textButtonStyle}
                  type="button"
                  onClick={() => setShowBank(false)}
                >
                  <Localized name="hide" />
                </Button>
              </div>
              <SelectBox
                items={bankMSBOptions}
                selectedValue={patch.bankMSB}
                onChange={selectBankMSB}
              />
            </div>
          )}
          {showBank && bankLSBOptions.length > 0 && (
            <div style={bankStyle}>
              <div style={headerStyle}>
                <Label>
                  <Localized name="bank-lsb" />
                </Label>
              </div>
              <SelectBox
                items={bankLSBOptions}
                selectedValue={patch.bankLSB}
                onChange={selectBankLSB}
              />
            </div>
          )}
        </div>
        <div style={{ marginTop: "1rem" }}>
          <Checkbox
            checked={isRhythmTrack}
            onChange={changeRhythmTrack}
            label={<Localized name="rhythm-track" />}
          />
        </div>
      </DialogContent>
      <DialogActions>
        {targetEvent && (
          <Button onClick={handleClickDelete} style={{ marginRight: "auto" }}>
            <Localized name="delete" />
          </Button>
        )}
        <Button onClick={onClose}>
          <Localized name="cancel" />
        </Button>
        {!showInsertButton && (
          <PrimaryButton onClick={handleClickOK}>
            <Localized name="ok" />
          </PrimaryButton>
        )}
        {showInsertButton && (
          <DropdownButton
            onClick={handleClickOK}
            actions={[
              {
                label: <Localized name="insert" />,
                onClick: handleClickInsert,
              },
            ]}
          >
            <Localized name="ok" />
          </DropdownButton>
        )}
      </DialogActions>
    </>
  )
}
