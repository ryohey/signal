import type { SplitPaneProps } from "@ryohey/react-split-pane"
import { type FC, type ReactNode, useEffect } from "react"
import { useAutoFocus } from "../../../hooks/useAutoFocus"
import { useIsCompact } from "../../../hooks/useIsCompact"
import { useControlSelection } from "../../control-pane/hooks/useControlSelection"
import EventList from "../../event-list/components/EventList"
import { useEventList } from "../../event-list/hooks/useEventList"
import { TrackList } from "../../track-list/components/TrackList"
import { useTrackList } from "../../track-list/hooks/useTrackList"
import { PianoRollScope } from "../context/PianoRollScope"
import { usePianoRoll } from "../hooks/usePianoRoll"
import { usePianoRollGlobalKeyboardShortcuts } from "../hooks/usePianoRollGlobalKeyboardShortcuts"
import { usePianoRollKeyboardShortcut } from "../hooks/usePianoRollKeyboardShortcut"
import { PianoRollHumanizeDialog } from "./dialogs/PianoRollHumanizeDialog"
import { PianoRollTransposeDialog } from "./dialogs/PianoRollTransposeDialog"
import { PianoRollVelocityDialog } from "./dialogs/PianoRollVelocityDialog"
import { PianoRollEditMenu } from "./menus/PianoRollEditMenu"
import PianoRoll from "./PianoRoll"
import { StyledSplitPane } from "./StyledSplitPane"
import { PianoRollToolbar } from "./toolbar/PianoRollToolbar"

// Always render the split pane and hide the side pane instead of unmounting
// it, so that toggling it does not remount the children (which would drop
// the keyboard focus to document.body)
const PaneLayout: FC<SplitPaneProps & { isShow: boolean; pane: ReactNode }> = ({
  isShow,
  pane,
  children,
  pane1Style = {},
  ...props
}) => (
  <StyledSplitPane
    {...props}
    allowResize={isShow}
    pane1Style={isShow ? pane1Style : { ...pane1Style, display: "none" }}
    resizerStyle={isShow ? {} : { display: "none" }}
  >
    <>{isShow && pane}</>
    {children}
  </StyledSplitPane>
)

const PianoRollPanes: FC = () => {
  const { open: showTrackList } = useTrackList()
  const { open: showEventList } = useEventList()

  return (
    <div style={{ display: "flex", flexGrow: 1, position: "relative" }}>
      <PaneLayout
        split="vertical"
        minSize={280}
        pane1Style={{ display: "flex" }}
        pane2Style={{ display: "flex" }}
        isShow={showTrackList}
        pane={<TrackList />}
      >
        <PaneLayout
          split="vertical"
          minSize={360}
          pane1Style={{ display: "flex" }}
          pane2Style={{ display: "flex" }}
          isShow={showEventList}
          pane={<EventList />}
        >
          <PianoRoll />
        </PaneLayout>
      </PaneLayout>
    </div>
  )
}

// A selection that is out of sight must not be there when coming back
const useResetSelectionOnLeave = () => {
  const { resetSelection } = usePianoRoll()
  const { resetAllSelections } = useControlSelection()

  useEffect(
    () => () => {
      resetSelection()
      resetAllSelections()
    },
    [resetSelection, resetAllSelections],
  )
}

export const PianoRollEditor: FC = () => {
  const keyboardShortcutProps = usePianoRollKeyboardShortcut()
  const ref = useAutoFocus<HTMLDivElement>()
  const isCompact = useIsCompact()

  usePianoRollGlobalKeyboardShortcuts()
  useResetSelectionOnLeave()

  return (
    <PianoRollScope>
      <PianoRollEditMenu />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          outline: "none",
        }}
        {...keyboardShortcutProps}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: The editor needs focus to receive keyboard shortcuts.
        tabIndex={0}
        ref={ref}
      >
        {isCompact ? (
          <div style={{ display: "flex", flexGrow: 1, minHeight: 0 }}>
            <PianoRoll />
          </div>
        ) : (
          <>
            <PianoRollToolbar />
            <PianoRollPanes />
          </>
        )}
      </div>
      <PianoRollTransposeDialog />
      <PianoRollVelocityDialog />
      <PianoRollHumanizeDialog />
    </PianoRollScope>
  )
}
