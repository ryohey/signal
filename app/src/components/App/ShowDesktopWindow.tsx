import { type FC, useEffect } from "react"

// The window of the desktop app stays hidden until the user interface is drawn
export const ShowDesktopWindow: FC = () => {
  useEffect(() => {
    // The first callback runs before the user interface is drawn, the second
    // one after
    let request = requestAnimationFrame(() => {
      request = requestAnimationFrame(() => {
        window.electronAPI.showWindow()
      })
    })
    return () => cancelAnimationFrame(request)
  }, [])

  return null
}
