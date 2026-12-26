import styled from "@emotion/styled"
import type { CheckedState } from "@radix-ui/react-checkbox"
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
import { type FC, useState } from "react"
import { SelectBox } from "../../../components/ui/SelectBox"
import { Localized } from "../../../localize/useLocalization"
import { SF1Browser } from "../../sf1/components/SF1Browser"
import { useInstrumentBrowser } from "../hooks/useInstrumentBrowser"
import { useShowBank } from "../hooks/useShowBank"
import { DrumKitCategoryName, FancyCategoryName } from "./CategoryName"
import { InstrumentLabel } from "./InstrumentLabel"
import { type InstrumentSource, SourceTabs } from "./SourceTabs"

const Finder = styled.div`
  display: flex;
`

const Left = styled.div`
  width: 13rem;
  display: flex;
  flex-direction: column;
`

const Right = styled.div`
  width: 18.5rem;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`

const Bank = styled.div`
  width: 13rem;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 1.5rem;
  margin-bottom: 0.5rem;
`

const TextButton = styled(Button)`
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

const Footer = styled.div`
  margin-top: 1rem;
`

export interface InstrumentBrowserProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  trackId: TrackId
  targetEvent?: TrackEventOf<ProgramChangeEvent>
  showInsertButton?: boolean
}

const dialogStyle = { maxWidth: "calc(100vw - 2rem)" }

// The arrow keys change the instrument right away
const focusList = (e: Event) => {
  const list = (e.currentTarget as HTMLElement).querySelector<HTMLElement>(
    `[data-testid="select-box"]`,
  )
  if (list !== null) {
    e.preventDefault()
    list.focus()
  }
}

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
    onOpenAutoFocus={focusList}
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
    selectSF1Instrument,
    changeRhythmTrack,
    applyInstrument,
    insertInstrumentAtCurrentPosition,
    deleteTargetEvent,
  } = useInstrumentBrowser(trackId, targetEvent)
  const [showBank, setShowBank] = useShowBank()
  const [source, setSource] = useState<InstrumentSource>(
    patch.sf1 ? "sf1" : "soundfont",
  )

  const handleChangeRhythmTrack = (state: CheckedState) =>
    changeRhythmTrack(state === true)

  const categoryOptions = categoryIndices.map((i) => ({
    value: i,
    label: isRhythmTrack ? (
      <DrumKitCategoryName />
    ) : (
      <FancyCategoryName programNumber={i * 8} />
    ),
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
        <SourceTabs source={source} onChange={setSource} />
        {source === "sf1" ? (
          <SF1Browser
            selectedReference={patch.sf1}
            isRhythmTrack={isRhythmTrack}
            onSelect={selectSF1Instrument}
          />
        ) : (
          <Finder>
            <Left>
              <Header>
                <Label>
                  <Localized name="categories" />
                </Label>
              </Header>
              <SelectBox
                items={categoryOptions}
                selectedValue={selectedCategoryIndex}
                onChange={selectCategory}
              />
            </Left>
            <Right>
              <Header>
                <Label>
                  <Localized name="instruments" />
                </Label>
                {!showBank && (
                  <TextButton type="button" onClick={() => setShowBank(true)}>
                    <Localized name="show-bank-msb" />
                  </TextButton>
                )}
              </Header>
              <SelectBox
                items={instrumentOptions}
                // With an sf1 instrument, the program is only for other players
                selectedValue={patch.sf1 ? undefined : patch.programNumber}
                onChange={selectInstrument}
              />
            </Right>
            {showBank && (
              <Bank>
                <Header>
                  <Label>
                    <Localized name="bank-msb" />
                  </Label>
                  <TextButton type="button" onClick={() => setShowBank(false)}>
                    <Localized name="hide" />
                  </TextButton>
                </Header>
                <SelectBox
                  items={bankMSBOptions}
                  selectedValue={patch.sf1 ? undefined : patch.bankMSB}
                  onChange={selectBankMSB}
                />
              </Bank>
            )}
            {showBank && bankLSBOptions.length > 0 && (
              <Bank>
                <Header>
                  <Label>
                    <Localized name="bank-lsb" />
                  </Label>
                </Header>
                <SelectBox
                  items={bankLSBOptions}
                  selectedValue={patch.sf1 ? undefined : patch.bankLSB}
                  onChange={selectBankLSB}
                />
              </Bank>
            )}
          </Finder>
        )}
        <Footer>
          <Checkbox
            checked={isRhythmTrack}
            onCheckedChange={handleChangeRhythmTrack}
            label={<Localized name="rhythm-track" />}
          />
        </Footer>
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
