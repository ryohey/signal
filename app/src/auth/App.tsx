import { ThemeProvider } from "@emotion/react"
import type { FC, ReactNode } from "react"
import { GlobalCSS } from "../components/Theme/GlobalCSS"
import { LocalizationContext } from "../localize/useLocalization"
import { themes } from "../theme/Theme"

export const App: FC<{ children: ReactNode }> = ({ children }) => {
  return (
    <ThemeProvider theme={themes.dark}>
      <LocalizationContext value={{ language: null }}>
        <GlobalCSS />
        {children}
      </LocalizationContext>
    </ThemeProvider>
  )
}
