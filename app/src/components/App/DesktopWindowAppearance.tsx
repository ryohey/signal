import { useTheme } from "@emotion/react"
import { type FC, useEffect } from "react"

// Tells the desktop app how to show its window
export const DesktopWindowAppearance: FC = () => {
  const { backgroundColor } = useTheme()

  // the color of the window the next time it opens
  useEffect(() => {
    window.electronAPI.setWindowBackground(backgroundColor)
  }, [backgroundColor])

  // The window stays hidden until now. The first frame callback runs before the
  // user interface is drawn, the second one after.
  useEffect(() => {
    let request = requestAnimationFrame(() => {
      request = requestAnimationFrame(() => {
        window.electronAPI.showWindow()
      })
    })
    return () => cancelAnimationFrame(request)
  }, [])

  return null
}
