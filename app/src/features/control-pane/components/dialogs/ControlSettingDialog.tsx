import { arrayMove } from "@dnd-kit/sortable"
import { css } from "@emotion/react"
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@signal-app/ui"
import { range } from "lodash-es"
import ChevronDoubleLeftIcon from "mdi-react/ChevronDoubleLeftIcon"
import ChevronDoubleRightIcon from "mdi-react/ChevronDoubleRightIcon"
import { useState } from "react"
import { DraggableList } from "../../../../components/DraggableList/DraggableList"
import { useRootView } from "../../../../hooks/useRootView"
import { Localized } from "../../../../localize/useLocalization"
import {
  type ControlMode,
  controlModeKey,
  defaultControlModes,
  isEqualControlMode,
} from "../../entities/ControlMode"
import { useControlPane } from "../../hooks/useControlPane"
import { ControlName } from "../ControlName"

const nonControllerControlModes: ControlMode[] = [
  {
    type: "velocity",
  },
  {
    type: "pitchBend",
  },
  {
    type: "lyrics",
  },
]

const getAllControlModes = (): ControlMode[] =>
  nonControllerControlModes.concat(
    range(0, 128).map((i) => ({ type: "controller", controllerType: i })),
  )

const itemStyle = css`
  padding: 0.5rem 1rem;
  white-space: nowrap;

  &[data-selected="true"] {
    background: var(--color-theme);
  }
`

const paneStyle = {
  flexGrow: 1,
  flexBasis: 0,
  overflow: "auto",
  background: "var(--color-background-secondary)",
} as const

const insertButtonStyle = css`
  background: var(--color-background-secondary);
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
  min-width: 7rem;
  justify-content: center;

  /* only the arrow fits between the lists on a narrow screen */
  @media (max-width: 599px) {
    min-width: 0;

    > span {
      display: none;
    }
  }
`

export const ControlSettingDialog = () => {
  const { openControlSettingDialog: open, setOpenControlSettingDialog } =
    useRootView()
  const { controlMode, controlModes, setControlMode, setControlModes } =
    useControlPane()
  const [selectedLeftMode, setSelectedLeftMode] = useState<ControlMode | null>(
    null,
  )
  const [selectedRightMode, setSelectedRightMode] =
    useState<ControlMode | null>(null)

  const leftModes = controlModes

  const rightModes = getAllControlModes().filter(
    (mode) => !controlModes.some((m) => isEqualControlMode(m, mode)),
  )

  const leftItems = leftModes.map((mode) => ({
    mode,
    isSelected:
      selectedLeftMode !== null && isEqualControlMode(mode, selectedLeftMode),
  }))

  const rightItems = rightModes.map((mode) => ({
    mode,
    isSelected:
      selectedRightMode !== null && isEqualControlMode(mode, selectedRightMode),
  }))

  const onClose = () => setOpenControlSettingDialog(false)

  // The pane goes to another tab when the one it shows is gone
  const removeControlModes = (nextModes: ControlMode[]) => {
    setControlModes(nextModes)
    if (!nextModes.some((mode) => isEqualControlMode(mode, controlMode))) {
      setControlMode(nextModes[0] ?? { type: "velocity" })
    }
  }

  const onClickAdd = () => {
    if (selectedRightMode) {
      setControlModes([...controlModes, selectedRightMode])
      setSelectedRightMode(null)
    }
  }

  const onClickRemove = () => {
    if (selectedLeftMode) {
      removeControlModes(
        controlModes.filter(
          (mode) => !isEqualControlMode(mode, selectedLeftMode),
        ),
      )
      setSelectedLeftMode(null)
    }
  }

  const onLeftItemMoved = (fromId: string, toId: string) => {
    const fromIndex = leftItems.findIndex(
      (item) => controlModeKey(item.mode) === fromId,
    )
    const toIndex = leftItems.findIndex(
      (item) => controlModeKey(item.mode) === toId,
    )
    if (fromIndex === -1 || toIndex === -1) {
      return
    }
    setControlModes(arrayMove(controlModes, fromIndex, toIndex))
  }

  const onClickRestoreDefaults = () => {
    removeControlModes(defaultControlModes)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={onClose}
      style={{ maxWidth: "40rem" }}
      aria-describedby={undefined}
    >
      <DialogTitle>
        <Localized name="control-settings" />
      </DialogTitle>
      <DialogContent>
        <div
          style={{
            // leaves room for the title and the buttons on a low screen
            maxHeight: "min(30rem, 85vh - 8rem)",
            display: "flex",
          }}
        >
          <div style={paneStyle}>
            <DraggableList
              items={leftItems}
              getItemId={(item) => controlModeKey(item.mode)}
              onItemMoved={onLeftItemMoved}
              render={(item) => (
                <div
                  css={itemStyle}
                  key={controlModeKey(item.mode)}
                  data-selected={item.isSelected}
                  onClick={() => {
                    setSelectedLeftMode(item.mode)
                    setSelectedRightMode(null)
                  }}
                >
                  <ControlName mode={item.mode} />
                </div>
              )}
            />
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "1rem",
            }}
          >
            <Button css={insertButtonStyle} onClick={onClickAdd}>
              <ChevronDoubleLeftIcon style={{ width: "1.25rem" }} />
              <span>Add</span>
            </Button>
            <Button css={insertButtonStyle} onClick={onClickRemove}>
              <span>Remove</span>
              <ChevronDoubleRightIcon style={{ width: "1.25rem" }} />
            </Button>
          </div>
          <div style={paneStyle}>
            {rightItems.map((item) => (
              <div
                css={itemStyle}
                key={controlModeKey(item.mode)}
                data-selected={item.isSelected}
                onClick={() => {
                  setSelectedLeftMode(null)
                  setSelectedRightMode(item.mode)
                }}
              >
                <ControlName mode={item.mode} />
              </div>
            ))}
          </div>
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClickRestoreDefaults}>
          <Localized name="restore-defaults" />
        </Button>
        <div style={{ flex: 1 }} />
        <Button onClick={onClose}>
          <Localized name="close" />
        </Button>
      </DialogActions>
    </Dialog>
  )
}
