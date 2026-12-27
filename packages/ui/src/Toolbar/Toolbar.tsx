import type { FC } from "react"

export const Toolbar: FC<React.PropsWithChildren> = ({ children }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      padding: "0.5rem 1rem",
      height: "3rem",
      boxSizing: "border-box",
      background: "var(--color-background)",
    }}
  >
    {children}
  </div>
)
