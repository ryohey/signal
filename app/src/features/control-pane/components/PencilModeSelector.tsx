import { css } from "@emotion/react"
import { Menu, MenuItem, Tooltip } from "@signal-app/ui"
import ArrowDropDownIcon from "mdi-react/ArrowDropDownIcon"
import CheckIcon from "mdi-react/CheckIcon"
import PencilIcon from "../../../images/icons/pencil.svg"
import { Localized } from "../../../localize/useLocalization"
import { type CurveType, curveTypes } from "../gestures/useCurveGesture"
import { useControlPane } from "../hooks/useControlPane"

const toolButtonStyle = css`
  border: none;
  outline: none;
  -webkit-appearance: none;
  padding: 0.25rem;
  color: var(--color-text-secondary);
  background: transparent;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;

  &[aria-pressed="true"] {
    color: var(--color-text);
  }

  &:hover {
    background: var(--color-highlight);
  }
`

const modeButtonStyle = css`
  ${toolButtonStyle}
  width: 2rem;
  text-transform: none;
  overflow: hidden;
  white-space: nowrap;
  border-bottom: 1px solid transparent;

  &[aria-pressed="true"] {
    border-bottom-color: var(--color-theme);
  }
`

const curveSplitButtonStyle = css`
  display: flex;
  border-bottom: 1px solid transparent;

  &:has(> [aria-pressed="true"]) {
    border-bottom-color: var(--color-theme);
  }
`

// Straight line icon
const LineIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="currentColor"
    aria-hidden="true"
  >
    <circle cx="3" cy="13" r="2" />
    <circle cx="13" cy="3" r="2" />
    <line
      x1="4.4"
      y1="11.6"
      x2="11.6"
      y2="4.4"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
)

// EaseIn icon: slow start, fast end (sine-based, gradual)
const EaseInIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <circle cx="2" cy="14" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="14" cy="2" r="1.5" fill="currentColor" stroke="none" />
    <path d="M 2 14 C 8 14 14 8 14 2" />
  </svg>
)

// EaseOut icon: fast start, slow end (sine-based, gradual)
const EaseOutIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <circle cx="2" cy="14" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="14" cy="2" r="1.5" fill="currentColor" stroke="none" />
    <path d="M 2 14 C 2 8 8 2 14 2" />
  </svg>
)

export function PencilModeSelector() {
  const {
    controlPencilMode,
    setControlPencilMode,
    controlCurveType,
    setControlCurveType,
  } = useControlPane()

  const onSelectPencilMode = () => setControlPencilMode("pencil")
  const onSelectLineMode = () => setControlPencilMode("line")
  const onSelectCurveMode = () => setControlPencilMode("curve")
  const onSelectCurveType = (type: CurveType) => {
    setControlCurveType(type)
    setControlPencilMode("curve")
  }

  const onWheelCurveButton = (e: React.WheelEvent) => {
    e.preventDefault()
    const index = curveTypes.indexOf(controlCurveType)
    const nextIndex = index + (e.deltaY > 0 ? 1 : -1)
    if (nextIndex < 0 || nextIndex >= curveTypes.length) {
      return
    }
    onSelectCurveType(curveTypes[nextIndex])
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        backgroundColor: "transparent",
        flexShrink: 0,
        borderLeft: "1px solid var(--color-border)",
      }}
    >
      <Tooltip title={<Localized name="control-pencil-tool" />}>
        <button
          type="button"
          css={modeButtonStyle}
          onMouseDown={onSelectPencilMode}
          aria-pressed={controlPencilMode === "pencil"}
        >
          <PencilIcon
            style={{
              width: "1.2rem",
              height: "1.2rem",
              fill: "currentColor",
            }}
            viewBox="0 0 128 128"
          />
        </button>
      </Tooltip>
      <Tooltip title={<Localized name="control-line-tool" />}>
        <button
          type="button"
          css={modeButtonStyle}
          onMouseDown={onSelectLineMode}
          aria-pressed={controlPencilMode === "line"}
        >
          <LineIcon />
        </button>
      </Tooltip>
      <div css={curveSplitButtonStyle} onWheel={onWheelCurveButton}>
        {/* The menu stays outside, its events would bring the tooltip back */}
        <Tooltip title={<Localized name="control-curve-tool" />}>
          <button
            type="button"
            css={toolButtonStyle}
            style={{ width: "1.75rem" }}
            onMouseDown={onSelectCurveMode}
            aria-pressed={controlPencilMode === "curve"}
          >
            <CurveIcon type={controlCurveType} />
          </button>
        </Tooltip>
        <Menu
          trigger={
            <button
              type="button"
              css={toolButtonStyle}
              style={{ width: "0.875rem", padding: 0 }}
            >
              <ArrowDropDownIcon />
            </button>
          }
        >
          {curveTypes.map((type) => (
            <MenuItem key={type} onClick={() => onSelectCurveType(type)}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  whiteSpace: "nowrap",
                }}
              >
                {controlCurveType === type ? (
                  <CheckIcon
                    style={{
                      width: "1rem",
                      height: "1rem",
                      fill: "currentColor",
                    }}
                  />
                ) : (
                  <div style={{ width: "1rem" }} />
                )}
                <CurveIcon type={type} />
                <CurveLabel type={type} />
              </div>
            </MenuItem>
          ))}
        </Menu>
      </div>
    </div>
  )
}

function CurveIcon({ type }: { type: CurveType }) {
  switch (type) {
    case "easeIn":
      return <EaseInIcon />
    case "easeOut":
      return <EaseOutIcon />
    case "linear":
      return null
  }
}

function CurveLabel({ type }: { type: CurveType }) {
  switch (type) {
    case "easeIn":
      return <Localized name="curve-ease-in" />
    case "easeOut":
      return <Localized name="curve-ease-out" />
    case "linear":
      return null
  }
}
