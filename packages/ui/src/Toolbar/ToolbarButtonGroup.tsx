import styled from "@emotion/styled"
import { ToolbarButton } from "./ToolbarButton"

export const ToolbarButtonGroup = styled.div`
  min-width: auto;
  overflow: hidden;
  white-space: nowrap;
  display: flex;
  align-items: center;
  cursor: pointer;
  flex-shrink: 0;
`

export const ToolbarButtonGroupItem = styled(ToolbarButton)`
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
