import { Slider } from "@signal-app/ui"
import type { FC } from "react"
import { Localized } from "../../../../localize/useLocalization"
import { usePanSlider } from "../../hooks/usePanSlider"

export const PanSlider: FC = () => {
  const { value, setValue, defaultValue, onPointerDown, onPointerUp } =
    usePanSlider()

  return (
    <div
      style={{
        display: "flex",
        flexGrow: 1,
        maxWidth: "8rem",
        minWidth: "5rem",
        marginLeft: "1rem",
        marginRight: "2rem",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          marginRight: "0.5rem",
          color: "var(--color-text-secondary)",
        }}
      >
        <Localized name="pan" />
      </div>
      <Slider
        value={value}
        onChange={setValue}
        onDoubleClick={() => setValue(defaultValue)}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        min={0}
        max={127}
        defaultValue={defaultValue}
        minStepsBetweenThumbs={1}
        marks={[defaultValue]}
      ></Slider>
    </div>
  )
}
