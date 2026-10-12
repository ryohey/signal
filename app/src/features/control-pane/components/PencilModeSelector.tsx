import styled from "@emotion/styled"
import { Menu, MenuItem, Tooltip } from "@signal-app/ui"
import ArrowDropDownIcon from "mdi-react/ArrowDropDownIcon"
import CheckIcon from "mdi-react/CheckIcon"
import { useState } from "react"
import PencilIcon from "../../../images/icons/pencil.svg"
import { Localized } from "../../../localize/useLocalization"
import { type CurveType, curveTypes } from "../gestures/useCurveGesture"
import { useControlPane } from "../hooks/useControlPane"

const Wrapper = styled.div`
  display: flex;
  flex-direction: row;
  background-color: transparent;
  flex-shrink: 0;
  border-left: 1px solid var(--color-border);
`

const ModeButton = styled.button<{ selected: boolean }>`
  border: none;
  outline: none;
  -webkit-appearance: none;
  width: 2rem;
  padding: 0.25rem;
  color: var(--color-text-secondary);
  background: transparent;
  text-transform: none;
  height: 2rem;
  overflow: hidden;
  white-space: nowrap;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-bottom: 1px solid transparent;

  ${(props) =>
    props.selected &&
    `
      color: var(--color-text);
      border-bottom: 1px solid var(--color-theme);
    `}

  &:hover {
    background: var(--color-highlight);
  }
`

const CurveSplitButton = styled.div<{ selected: boolean }>`
  display: flex;
  flex-direction: row;
  align-items: stretch;
  border-bottom: 1px solid transparent;

  ${(props) =>
    props.selected &&
    `
      border-bottom: 1px solid var(--color-theme);
    `}
`

const CurveMainButton = styled.button<{ selected: boolean }>`
  border: none;
  outline: none;
  -webkit-appearance: none;
  width: 1.75rem;
  padding: 0.25rem 0.25rem 0.25rem 0.25rem;
  color: ${(props) =>
    props.selected ? "var(--color-text)" : "var(--color-text-secondary)"};
  background: transparent;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-bottom: none;

  &:hover {
    background: var(--color-highlight);
  }
`

const CurveDropdownButton = styled.button`
  border: none;
  outline: none;
  -webkit-appearance: none;
  width: 0.875rem;
  padding: 0;
  color: var(--color-text-secondary);
  background: transparent;
  height: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-bottom: none;

  &:hover {
    background: var(--color-highlight);
  }
`

const CurveMenuItemContent = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  white-space: nowrap;
`

const CheckMark = styled(CheckIcon)`
  width: 1rem;
  height: 1rem;
  fill: currentColor;
`

const CheckMarkSpace = styled.div`
  width: 1rem;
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
  const [dropdownOpen, setDropdownOpen] = useState(false)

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
    setControlCurveType(curveTypes[nextIndex])
    setControlPencilMode("curve")
  }

  return (
    <Wrapper>
      <Tooltip title={<Localized name="control-pencil-tool" />}>
        <ModeButton
          onMouseDown={onSelectPencilMode}
          selected={controlPencilMode === "pencil"}
        >
          <PencilIcon
            style={{
              width: "1.2rem",
              height: "1.2rem",
              fill: "currentColor",
            }}
            viewBox="0 0 128 128"
          />
        </ModeButton>
      </Tooltip>
      <Tooltip title={<Localized name="control-line-tool" />}>
        <ModeButton
          onMouseDown={onSelectLineMode}
          selected={controlPencilMode === "line"}
        >
          <LineIcon />
        </ModeButton>
      </Tooltip>
      <Tooltip title={<Localized name="control-curve-tool" />}>
        <CurveSplitButton
          selected={controlPencilMode === "curve"}
          onWheel={onWheelCurveButton}
        >
          <CurveMainButton
            onMouseDown={onSelectCurveMode}
            selected={controlPencilMode === "curve"}
          >
            <CurveIcon type={controlCurveType} />
          </CurveMainButton>
          <Menu
            open={dropdownOpen}
            onOpenChange={setDropdownOpen}
            trigger={
              <CurveDropdownButton>
                <ArrowDropDownIcon />
              </CurveDropdownButton>
            }
          >
            {curveTypes.map((type) => (
              <MenuItem key={type} onClick={() => onSelectCurveType(type)}>
                <CurveMenuItemContent>
                  {controlCurveType === type ? (
                    <CheckMark />
                  ) : (
                    <CheckMarkSpace />
                  )}
                  <CurveIcon type={type} />
                  <CurveLabel type={type} />
                </CurveMenuItemContent>
              </MenuItem>
            ))}
          </Menu>
        </CurveSplitButton>
      </Tooltip>
    </Wrapper>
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
