import { observeDrag } from "../../../helpers/observeDrag"
import { useTickScroll } from "../../../hooks/useTickScroll"

export const useDragScrollGesture = () => {
  const { scrollLeft, setScrollLeftInPixels, setAutoScroll } = useTickScroll()

  return (e: MouseEvent) => {
    const startX = e.clientX

    observeDrag({
      onMouseMove(e) {
        setScrollLeftInPixels(Math.max(0, scrollLeft - (e.clientX - startX)))
        setAutoScroll(false)
      },
    })
  }
}
