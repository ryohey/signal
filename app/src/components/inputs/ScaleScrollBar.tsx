import { css } from "@emotion/react"
import useComponentSize from "@rehooks/component-size"
import Add from "mdi-react/AddIcon"
import FiberManualRecord from "mdi-react/FiberManualRecordIcon"
import Minus from "mdi-react/MinusIcon"
import React, { type FC, useRef } from "react"
import { useIsCompact } from "../../hooks/useIsCompact"
import { BAR_WIDTH, ScrollBar, type ScrollBarProps } from "./ScrollBar"

const scaleButtonStyle = css`
  display: flex;
  align-items: center;
  justify-content: center;
  height: ${BAR_WIDTH}px;
  width: ${BAR_WIDTH}px;

  > svg {
    width: 15px;
    height: 15px;
    transform: scale(0.8);
  }
`

type ScaleScrollBarProps = Omit<
  ScrollBarProps,
  "isVertical" | "barLength" | "style"
> & {
  onClickScaleDown?: () => void
  onClickScaleReset?: () => void
  onClickScaleUp?: () => void
}

export const HorizontalScaleScrollBar: FC<ScaleScrollBarProps> = (props) => {
  const ref = useRef<HTMLDivElement>(null)
  const size = useComponentSize(ref)

  const barLength = size.width - BAR_WIDTH * 3
  if (useIsCompact()) {
    return null
  }
  return (
    <ScrollBar ref={ref} isVertical={false} {...props} barLength={barLength}>
      <div css={scaleButtonStyle} onClick={props.onClickScaleDown}>
        <Minus />
      </div>
      <div css={scaleButtonStyle} onClick={props.onClickScaleReset}>
        <FiberManualRecord />
      </div>
      <div css={scaleButtonStyle} onClick={props.onClickScaleUp}>
        <Add />
      </div>
    </ScrollBar>
  )
}

export const VerticalScaleScrollBar: FC<
  React.PropsWithChildren<ScaleScrollBarProps>
> = (props) => {
  const ref = useRef<HTMLDivElement>(null)
  const size = useComponentSize(ref)

  const barLength = size.height - BAR_WIDTH * 3
  if (useIsCompact()) {
    return null
  }
  return (
    <ScrollBar ref={ref} isVertical={true} {...props} barLength={barLength}>
      <div css={scaleButtonStyle} onClick={props.onClickScaleUp}>
        <Add />
      </div>
      <div css={scaleButtonStyle} onClick={props.onClickScaleReset}>
        <FiberManualRecord />
      </div>
      <div css={scaleButtonStyle} onClick={props.onClickScaleDown}>
        <Minus />
      </div>
    </ScrollBar>
  )
}
