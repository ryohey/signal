import { css } from "@emotion/react"
import type { ComponentProps } from "react"
import { ToolbarButton } from "./ToolbarButton"

export const ToolbarButtonGroup = ({
  style,
  ...props
}: ComponentProps<"div">) => (
  <div
    {...props}
    style={{
      minWidth: "auto",
      overflow: "hidden",
      whiteSpace: "nowrap",
      display: "flex",
      alignItems: "center",
      cursor: "pointer",
      flexShrink: 0,
      ...style,
    }}
  />
)

const toolbarButtonGroupItemStyle = css`
  padding: 0 0.5rem;
  margin: 0;
  flex-shrink: 1;
  border-radius: 4px;

  &:first-of-type {
    border-radius: 4px 0 0 4px;
  }

  &:last-child {
    border-radius: 0 4px 4px 0;
  }
`

export const ToolbarButtonGroupItem = (
  props: ComponentProps<typeof ToolbarButton>,
) => <ToolbarButton css={toolbarButtonGroupItemStyle} {...props} />
