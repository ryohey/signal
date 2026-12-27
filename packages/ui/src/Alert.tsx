import Warning from "mdi-react/AlertIcon"
import Info from "mdi-react/InformationIcon"
import type { CSSProperties, FC } from "react"

export type Severity = "info" | "warning"

const SeverityIcon: FC<{ severity: Severity; style: CSSProperties }> = ({
  severity,
  ...props
}) => {
  switch (severity) {
    case "info":
      return <Info {...props} />
    case "warning":
      return <Warning {...props} />
  }
}

export const Alert: FC<
  React.DetailedHTMLProps<
    React.HTMLAttributes<HTMLDivElement>,
    HTMLDivElement
  > & { severity: Severity }
> = ({ children, severity, style, ...props }) => {
  return (
    <div
      style={{
        background: "var(--color-background-secondary)",
        display: "flex",
        padding: "1rem",
        borderRadius: "0.5rem",
        lineHeight: 1.5,
        ...style,
      }}
      {...props}
    >
      <SeverityIcon
        severity={severity}
        style={{ marginRight: "1rem", flexShrink: "0" }}
      />
      <div style={{ flexGrow: "1", display: "flex", alignItems: "center" }}>
        {children}
      </div>
    </div>
  )
}
