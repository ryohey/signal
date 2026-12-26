import { useTheme } from "@emotion/react"
import { type FC, useEffect } from "react"

// Tells the desktop app the color of its window, which shows before the page is
// drawn the next time it starts
export const DesktopWindowBackground: FC = () => {
  const { backgroundColor } = useTheme()

  useEffect(() => {
    window.electronAPI.setWindowBackground(backgroundColor)
  }, [backgroundColor])

  return null
}
