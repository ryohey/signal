import { Slider } from "@signal-app/ui"
import VolumeUp from "mdi-react/VolumeHighIcon"
import type { FC } from "react"
import { useVolumeSlider } from "../../hooks/useVolumeSlider"

export const VolumeSlider: FC = () => {
  const { value, setValue, onPointerDown, onPointerUp } = useVolumeSlider()

  return (
    <div
      style={{
        display: "flex",
        flexGrow: 1,
        maxWidth: "8rem",
        minWidth: "5rem",
        marginLeft: "1rem",
        marginRight: "1rem",
        alignItems: "center",
      }}
    >
      <VolumeUp
        style={{
          width: "1.3rem",
          height: "2rem",
          color: "var(--color-text-secondary)",
          marginRight: "0.5rem",
        }}
      />
      <Slider
        value={value}
        onChange={setValue}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        max={127}
        minStepsBetweenThumbs={1}
      />
    </div>
  )
}
