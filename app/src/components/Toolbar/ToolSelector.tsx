import { css } from "@emotion/react"
import {
  ToolbarButtonGroup,
  ToolbarButtonGroupItem,
  Tooltip,
} from "@signal-app/ui"
import HandIcon from "mdi-react/CursorMoveIcon"
import type { FC } from "react"
import PencilIcon from "../../images/icons/pencil.svg"
import SelectionIcon from "../../images/icons/selection.svg"
import { Localized } from "../../localize/useLocalization"

export interface ToolSelectorProps {
  mouseMode: "pencil" | "selection" | "hand"
  showHand?: boolean
  onSelect: (mouseMode: "pencil" | "selection" | "hand") => void
}

const iconWrapperStyle = css`
  display: flex;

  > svg {
    width: 1.3rem;
    height: 1.3rem;
    fill: currentColor;
  }
`

export const ToolSelector: FC<ToolSelectorProps> = ({
  mouseMode,
  showHand = false,
  onSelect,
}) => {
  return (
    <ToolbarButtonGroup
      style={{ backgroundColor: "transparent", marginRight: "1rem" }}
    >
      {showHand && (
        <ToolbarButtonGroupItem
          data-toolbar-action="hand"
          onMouseDown={() => onSelect("hand")}
          selected={mouseMode === "hand"}
        >
          <div css={iconWrapperStyle}>
            <HandIcon />
          </div>
        </ToolbarButtonGroupItem>
      )}
      <ToolbarButtonGroupItem
        data-toolbar-action="pencil"
        onMouseDown={() => onSelect("pencil")}
        selected={mouseMode === "pencil"}
      >
        <Tooltip
          title={
            <>
              <Localized name="pencil-tool" /> [1]
            </>
          }
        >
          <div css={iconWrapperStyle}>
            <PencilIcon viewBox="0 0 128 128" />
          </div>
        </Tooltip>
      </ToolbarButtonGroupItem>
      <ToolbarButtonGroupItem
        data-toolbar-action="selection"
        onMouseDown={() => onSelect("selection")}
        selected={mouseMode === "selection"}
      >
        <Tooltip
          title={
            <>
              <Localized name="selection-tool" /> [2]
            </>
          }
        >
          <div css={iconWrapperStyle}>
            <SelectionIcon viewBox="0 0 128 128" />
          </div>
        </Tooltip>
      </ToolbarButtonGroupItem>
    </ToolbarButtonGroup>
  )
}
