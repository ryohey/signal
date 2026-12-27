import { type FC, useRef } from "react"
import { useHeardTickEffect } from "../hooks/usePlayer"
import { useTickScroll } from "../hooks/useTickScroll"

/**
 * The line at the tick that is heard now. Put it over a canvas, in a positioned
 * parent.
 *
 * It moves in every frame during playback, so it neither renders React
 * components nor redraws the canvas for that.
 */
export const PlaybackCursor: FC<{ width: number; height: number }> = ({
  width,
  height,
}) => {
  const ref = useRef<HTMLDivElement>(null)
  const { transform, scrollLeft } = useTickScroll()

  useHeardTickEffect((tick) => {
    if (ref.current === null) {
      return
    }
    const x = transform.getX(tick) - scrollLeft
    // keep the line sharp by staying on the pixels of the screen
    const ratio = window.devicePixelRatio
    ref.current.style.transform = `translateX(${Math.round(x * ratio) / ratio}px)`
  })

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        overflow: "hidden",
        pointerEvents: "none",
        width,
        height,
      }}
    >
      <div
        style={{
          width: 1,
          height: "100%",
          background: "rgb(255, 0, 0)",
          willChange: "transform",
        }}
        ref={ref}
        data-testid="playback-cursor"
      />
    </div>
  )
}
