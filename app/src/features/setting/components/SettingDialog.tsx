import { css } from "@emotion/react"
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
import { SoundFontSettingsView } from "../../soundfont/components/SoundFontSettingView"
import { EffectsSettingsView } from "../../synthesizer/components/EffectsSettingsView"
import { GeneralSettingsView } from "./GeneralSettingsView"
import { SettingNavigation, type SettingRoute } from "./SettingNavigation"

const contentStyle = css`
  display: flex;

  @media (max-width: 599px) {
    flex-direction: column;
  }
`

const RouteContent: FC<{ route: SettingRoute }> = ({ route }) => {
  switch (route) {
    case "general":
      return <GeneralSettingsView />
    case "midi":
      return <MIDIDeviceView />
    case "soundfont":
      return <SoundFontSettingsView />
    case "effects":
      return <EffectsSettingsView />
  }
}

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
      <DialogContent css={contentStyle}>
        <SettingNavigation route={route} onChange={setRoute} />
        <div style={{ flexGrow: "1", minWidth: "0", minHeight: "24rem" }}>
          <RouteContent route={route} />
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>
          <Localized name="close" />
        </Button>
      </DialogActions>
    </Dialog>
  )
}
