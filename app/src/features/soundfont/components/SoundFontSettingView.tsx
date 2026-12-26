import styled from "@emotion/styled"
import { isRunningInElectron } from "@signal-app/core"
import {
  Alert,
  Button,
  DialogContent,
  DialogSectionTitle,
} from "@signal-app/ui"
import type { ChangeEvent, FC } from "react"
import { FileInput } from "../../../components/Navigation/LegacyFileMenu"
import { isIOS } from "../../../helpers/platform"
import { Localized } from "../../../localize/useLocalization"
import { useSoundFont } from "../hooks/useSoundFont"
import { SoundFontList } from "./SoundFontList"
import { SoundFontScanPathList } from "./SoundFontScanPathList"

// Not used on iOS, where these keep .sf2 files from being picked
const SOUND_FONT_EXTENSIONS = ".sf2,.sf3,.sf4,.dls,.sfogg"

const OpenFileButton = styled(Button)`
  display: inline-flex;
  align-items: center;
`

const SectionTitle = styled.div`
  font-weight: bold;
  margin: 1rem 0;
`

export const SoundFontSettingsView: FC = () => {
  const { addSoundFont } = useSoundFont()

  // TODO: add open local file dialog and put it to SoundFontStore
  const onOpenSoundFont = async (e: ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    const file = e.currentTarget.files?.item(0)
    if (file) {
      const arrayBuffer = await file.arrayBuffer()
      addSoundFont({ type: "local", data: arrayBuffer }, { name: file.name })
    }
  }

  return (
    <>
      <DialogSectionTitle>
        <Localized name="soundfont" />
      </DialogSectionTitle>
      <DialogContent>
        <SoundFontList />
        {!isRunningInElectron() && (
          <>
            <FileInput
              onChange={onOpenSoundFont}
              {...(isIOS() ? {} : { accept: SOUND_FONT_EXTENSIONS })}
            >
              <OpenFileButton as="div">
                <Localized name="add" />
              </OpenFileButton>
            </FileInput>
            <Alert severity="info" style={{ marginTop: "1rem" }}>
              <Localized name="soundfont-save-notice" />
            </Alert>
          </>
        )}
        {isRunningInElectron() && (
          <>
            <SectionTitle>
              <Localized name="soundfont-location" />
            </SectionTitle>
            <SoundFontScanPathList />
          </>
        )}
      </DialogContent>
    </>
  )
}
