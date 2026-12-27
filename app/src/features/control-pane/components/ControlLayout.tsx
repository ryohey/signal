import { css } from "@emotion/react"
import useComponentSize from "@rehooks/component-size"
import DotsHorizontalIcon from "mdi-react/DotsHorizontalIcon"
import React, { type FC, type HTMLAttributes, useRef } from "react"
import { observeDrag } from "../../../helpers/observeDrag"
import { useRootView } from "../../../hooks/useRootView"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useTouch } from "../../../hooks/useTouch"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import { usePianoRollTool } from "../../piano-roll/hooks/usePianoRollTool"
import {
  type ControlMode,
  controlModeKey,
  isEqualControlMode,
} from "../entities/ControlMode"
import { useControlPane } from "../hooks/useControlPane"
import { ControlName } from "./ControlName"

interface TabBarProps {
  onSelect: (mode: ControlMode) => void
  selectedMode: ControlMode
}

const tabButtonBaseStyle = css`
  background: transparent;
  -webkit-appearance: none;
  padding: 0.5em 0.8em;
  color: var(--color-text-secondary);
  outline: none;
  font-size: 0.75rem;
  cursor: default;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &:hover {
    background: var(--color-highlight);
  }
`

const tabButtonStyle = css`
  ${tabButtonBaseStyle}
  min-width: 4rem;
  overflow: hidden;
  border-bottom: 1px solid;
  border-color: transparent;
  color: var(--color-text-secondary);

  &[data-selected="true"] {
    border-color: var(--color-theme);
    color: var(--color-text);
  }
`

const toolbarStyle = css`
  box-sizing: border-box;
  display: flex;
  height: 2rem;
  flex-shrink: 0;
  overflow-x: auto;

  &::-webkit-scrollbar {
    display: none;
  }
`

const TabBar: FC<TabBarProps> = ({ onSelect, selectedMode }) => {
  const { setOpenControlSettingDialog } = useRootView()
  const { controlModes } = useControlPane()

  return (
    <div css={toolbarStyle}>
      {controlModes.map((mode) => (
        <div
          css={tabButtonStyle}
          data-selected={isEqualControlMode(selectedMode, mode)}
          onMouseDown={() => onSelect(mode)}
          key={controlModeKey(mode)}
        >
          <span
            style={{
              textOverflow: "ellipsis",
              overflow: "hidden",
              whiteSpace: "nowrap",
            }}
          >
            <ControlName mode={mode} />
          </span>
        </div>
      ))}
      <div
        css={tabButtonBaseStyle}
        onClick={() => setOpenControlSettingDialog(true)}
      >
        <DotsHorizontalIcon style={{ width: "1rem" }} />
      </div>
    </div>
  )
}

const contentStyle = css`
  flex-grow: 1;
  position: relative;
  outline: none;

  > canvas,
  > .LineGraph {
    position: absolute;
    top: 0;
    left: 0;
  }
`

const TAB_HEIGHT = 32
const BORDER_WIDTH = 1

export interface ControlContentProps {
  width: number
  height: number
  axisWidth: number
}

export type ControlLayoutProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "children" | "content"
> & {
  axisWidth: number
  content: (props: ControlContentProps) => React.ReactNode
  toolbarTrailing?: React.ReactNode
  // the velocity and lyrics lanes edit notes, so they activate the notes pane
  pane: "notes" | "control"
}

export const ControlLayout: FC<ControlLayoutProps> = ({
  content,
  axisWidth,
  toolbarTrailing,
  pane,
  ...props
}) => {
  const ref = useRef(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const containerSize = useComponentSize(ref)
  const { setActivePane } = usePianoRoll()
  const tool = usePianoRollTool()
  const { controlMode: mode, setControlMode } = useControlPane()

  const { setScrollLeftInPixels, setAutoScroll, scaleAroundPointX } =
    useTickScroll()

  useTouch(contentRef, {
    onScroll: ({ x }) => {
      setScrollLeftInPixels((prev) => prev - x)
      setAutoScroll(false)
    },
    onPinch: (axis, ratio, center) => {
      if (axis === "x") {
        scaleAroundPointX(ratio - 1, center.x)
      }
    },
  })

  // The other tools of a phone have nothing to do here
  const isScrollTool = tool === "hand" || tool === "resize"

  const onPointerDownCapture = (e: React.PointerEvent) => {
    if (!isScrollTool || !(e.target instanceof HTMLCanvasElement)) {
      return
    }
    // useTouch holds this one back and sends it again, without a second finger
    if (e.pointerType === "touch" && e.isTrusted) {
      return
    }
    e.stopPropagation()
    let lastX = 0
    observeDrag(e.nativeEvent, {
      onMouseMove: (_e, { x }) => {
        const dx = x - lastX
        lastX = x
        setScrollLeftInPixels((prev) => prev - dx)
        setAutoScroll(false)
      },
    })
  }

  const onFocus = () => setActivePane(pane)
  const onBlur = () => setActivePane(null)

  const controlSize = {
    width: containerSize.width - axisWidth - BORDER_WIDTH,
    height: containerSize.height - TAB_HEIGHT,
    axisWidth,
  }

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "var(--color-background)",
        outline: "none",
      }}
      ref={ref}
      {...props}
    >
      <div
        style={{
          position: "relative",
          display: "flex",
          alignItems: "stretch",
          paddingLeft: axisWidth,
        }}
      >
        <div style={{ flex: "1", overflow: "hidden" }}>
          <TabBar onSelect={setControlMode} selectedMode={mode} />
        </div>
        {toolbarTrailing}
      </div>
      {/* only the graph takes focus, so clicking the tabs does not activate the pane */}
      <div
        css={contentStyle}
        ref={contentRef}
        // biome-ignore lint/a11y/noNoninteractiveTabindex: The editor needs focus to receive keyboard shortcuts.
        tabIndex={0}
        data-pane={pane}
        onPointerDownCapture={onPointerDownCapture}
        onFocus={onFocus}
        onBlur={onBlur}
      >
        {content(controlSize)}
      </div>
    </div>
  )
}
