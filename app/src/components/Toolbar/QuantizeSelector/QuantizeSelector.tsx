import {
  ToolbarButtonGroup,
  ToolbarButtonGroupItem,
  Tooltip,
} from "@signal-app/ui"
import FiberManualRecord from "mdi-react/FiberManualRecordIcon"
import MusicNote from "mdi-react/MusicNoteIcon"
import { type FC, useId } from "react"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { Localized } from "../../../localize/useLocalization"
import { QuantizePopup } from "./QuantizePopup"

function calcQuantize(num: number, dot: boolean, triplet: boolean): number {
  let val = num
  if (dot) {
    val /= 1.5
  }
  if (triplet) {
    val *= 1.5
  }
  return val
}

export interface QuantizeSelectorProps {
  value: number
  enabled: boolean
  onSelect: (value: number) => void
  onClickSwitch: () => void
  /** Where the popup opens. */
  side?: "top" | "bottom"
}

const QuantizeSelectorContent = ({
  value,
  enabled,
  onSelect,
  onClickSwitch,
  side = "bottom",
}: QuantizeSelectorProps) => {
  // 整数ではなく 1.5 をかけると整数になるとき付点
  // When it is not integer and multiply 1.5 becomes integer, it becomes a dotted note

  const dot = value % 1 !== 0 && (value * 1.5) % 1 === 0

  // 1.5 で割ると整数になるとき3連符
  // When divided by 1.5, when it becomes an it becomes a triplet (here triplet is a musical term)
  const triplet = (value / 1.5) % 1 === 0

  // 逆算するために triplet と dot を逆にする
  // Reverse TRIPLET and DOT to reverse
  const denominator = calcQuantize(value, triplet, dot)

  const popupId = useId()
  const list = [1, 2, 4, 8, 16, 32, 64, 128]

  return (
    <ToolbarButtonGroup style={{ marginRight: "1em", alignItems: "stretch" }}>
      <QuantizePopup
        id={popupId}
        side={side}
        value={denominator}
        values={list}
        dotted={dot}
        triplet={triplet}
        onChangeValue={(d) => onSelect(calcQuantize(d, dot, triplet))}
        onChangeDotted={(d) => onSelect(calcQuantize(denominator, d, false))}
        onChangeTriplet={(t) => onSelect(calcQuantize(denominator, false, t))}
      />
      <Tooltip title={<Localized name="snap-to-grid" />}>
        <ToolbarButtonGroupItem
          style={{ padding: "0.4rem" }}
          selected={enabled}
          onMouseDown={onClickSwitch}
        >
          <MusicNote style={{ width: "1.1rem" }} />
        </ToolbarButtonGroupItem>
      </Tooltip>
      <ToolbarButtonGroupItem
        popoverTarget={popupId}
        style={{ padding: 0, anchorName: "--quantize" }}
        onWheel={(e) => {
          const currentIndex = list.indexOf(denominator)
          const delta = e.deltaY < 0 ? 1 : -1
          const index = Math.min(
            list.length - 1,
            Math.max(0, currentIndex + delta),
          )
          onSelect(calcQuantize(list[index], dot, triplet))
        }}
      >
        <div
          style={{
            minWidth: "3em",
            pointerEvents: "none",
            fontSize: "0.9rem",
            fontFamily: "var(--font-mono)",
          }}
        >
          <span className="denominator">{denominator}</span>
          {triplet && (
            <span
              style={{
                color: "var(--color-text-secondary)",
                fontSize: "70%",
                padding: "0 0.24em",
              }}
            >
              3
            </span>
          )}
          {dot && (
            <FiberManualRecord
              style={{
                top: "-0.5rem",
                left: "0.1rem",
                position: "relative",
                width: "0.5rem",
                height: "0.5rem",
                margin: "0 -0.1rem",
              }}
            />
          )}
        </div>
      </ToolbarButtonGroupItem>
    </ToolbarButtonGroup>
  )
}

export const QuantizeSelector: FC<Pick<QuantizeSelectorProps, "side">> = (
  props,
) => {
  const { quantize, setQuantize, isQuantizeEnabled, setIsQuantizeEnabled } =
    useQuantizer()

  const onClickQuantizeSwitch = () => {
    setIsQuantizeEnabled((prev) => !prev)
  }

  return (
    <QuantizeSelectorContent
      value={quantize}
      enabled={isQuantizeEnabled}
      onSelect={setQuantize}
      onClickSwitch={onClickQuantizeSwitch}
      {...props}
    />
  )
}
