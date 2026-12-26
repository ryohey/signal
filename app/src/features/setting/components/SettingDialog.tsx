import styled from "@emotion/styled"
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@signal-app/ui"
import { type FC, useState } from "react"
import { useRootView } from "../../../hooks/useRootView"
import { Localized } from "../../../localize/useLocalization"
import { MIDIDeviceView } from "../../midi-device/components/MIDIDeviceView"
import { SF1SettingsView } from "../../sf1/components/SF1SettingsView"
import { SoundFontSettingsView } from "../../soundfont/components/SoundFontSettingView"
import { EffectsSettingsView } from "../../synthesizer/components/EffectsSettingsView"
import { GeneralSettingsView } from "./GeneralSettingsView"
import { SettingNavigation, type SettingRoute } from "./SettingNavigation"

const RouteContent: FC<{ route: SettingRoute }> = ({ route }) => {
  switch (route) {
    case "general":
      return <GeneralSettingsView />
    case "midi":
      return <MIDIDeviceView />
    case "soundfont":
      return <SoundFontSettingsView />
    case "sf1":
      return <SF1SettingsView />
    case "effects":
      return <EffectsSettingsView />
  }
}
const Content = styled.div`
  flex-grow: 1;
  min-width: 0;
  min-height: 24rem;
`

export const SettingDialog: FC = () => {
  const { openSettingDialog: open, setOpenSettingDialog } = useRootView()
  const [route, setRoute] = useState<SettingRoute>("general")

  const onClose = () => setOpenSettingDialog(false)

  return (
    <Dialog
      open={open}
      onOpenChange={onClose}
      style={{ minWidth: "32rem" }}
      aria-describedby={undefined}
    >
      <DialogTitle>
        <Localized name="settings" />
      </DialogTitle>
      <DialogContent style={{ display: "flex", flexDirection: "row" }}>
        <SettingNavigation route={route} onChange={setRoute} />
        <Content>
          <RouteContent route={route} />
        </Content>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          <Localized name="close" />
        </Button>
      </DialogActions>
    </Dialog>
  )
}
