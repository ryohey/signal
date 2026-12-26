import { isRunningInElectron } from "@signal-app/core"
import { ActionDialog, ProgressDialog, PromptDialog } from "@signal-app/ui"
import {
  DialogProvider,
  ProgressProvider,
  PromptProvider,
  ToastProvider,
} from "dialog-hooks"
import React from "react"
import { ArrangeViewProvider } from "../../features/arrange/hooks/useArrangeView"
import { ControlSelectionProvider } from "../../features/control-pane/hooks/useControlSelection"
import { MIDIDeviceProvider } from "../../features/midi-device/hooks/useMIDIDevice"
import { PianoRollProvider } from "../../features/piano-roll/context/PianoRollProvider"
import { TempoEditorProvider } from "../../features/tempo-editor/context/TempoEditorProvider"
import { TrackListProvider } from "../../features/track-list/hooks/useTrackList"
import { VerticalViewProvider } from "../../features/vertical-view/context/VerticalViewProvider"
import { AuthProvider } from "../../hooks/useAuth"
import { TrackMuteProvider } from "../../hooks/useTrackMute"
import { ThemeProvider } from "../../theme/ThemeProvider"
import { RootView } from "../RootView/RootView"
import { GlobalCSS } from "../Theme/GlobalCSS"
import { Toast } from "../ui/Toast"
import { DesktopUpdateNotice } from "./DesktopUpdateNotice"
import { ElectronCallbackHandler } from "./ElectronCallbackHandler"
import { LocalizationProvider } from "./LocalizationProvider"

export function App() {
  return (
    <React.StrictMode>
      <ThemeProvider>
        <ToastProvider component={Toast}>
          <PromptProvider component={PromptDialog}>
            <DialogProvider component={ActionDialog}>
              <ProgressProvider component={ProgressDialog}>
                <LocalizationProvider>
                  <AuthProvider>
                    <MIDIDeviceProvider>
                      <TrackMuteProvider>
                        <TrackListProvider>
                          <PianoRollProvider>
                            <ControlSelectionProvider>
                              <ArrangeViewProvider>
                                <TempoEditorProvider>
                                  <VerticalViewProvider>
                                    <GlobalCSS />
                                    {isRunningInElectron() && (
                                      <>
                                        <ElectronCallbackHandler />
                                        <DesktopUpdateNotice />
                                      </>
                                    )}
                                    <RootView />
                                  </VerticalViewProvider>
                                </TempoEditorProvider>
                              </ArrangeViewProvider>
                            </ControlSelectionProvider>
                          </PianoRollProvider>
                        </TrackListProvider>
                      </TrackMuteProvider>
                    </MIDIDeviceProvider>
                  </AuthProvider>
                </LocalizationProvider>
              </ProgressProvider>
            </DialogProvider>
          </PromptProvider>
        </ToastProvider>
      </ThemeProvider>
    </React.StrictMode>
  )
}
