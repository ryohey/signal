import { css, keyframes, useTheme } from "@emotion/react"
import type { ToastSeverity } from "dialog-hooks"
import ErrorIcon from "mdi-react/AlertCircleIcon"
import Warning from "mdi-react/AlertIcon"
import CheckCircle from "mdi-react/CheckCircleIcon"
import Info from "mdi-react/InformationIcon"
import { type FC, useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { useIsCompact, useIsLandscape } from "../../hooks/useIsCompact"
import type { Theme } from "../../theme/Theme"

export interface ToastProps {
  action?: React.ReactNode
  message: string
  severity: ToastSeverity
  onExited: () => void
}

const contentShow = keyframes`
  from {
    opacity: 0;
    transform: translate(0, 0.5rem) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translate(0, 0) scale(1);
  }
`

const contentHide = keyframes`
  from {
    opacity: 1;
    transform: translate(0, 0) scale(1);
  }
  to {
    opacity: 0;
    transform: translate(0, 0.5rem) scale(0.96);
  }
`

const contentStyle = (show: boolean) => css`
  margin: 0 auto;
  background: var(--color-background-secondary);
  padding: 1rem;
  border-radius: 0.5rem;
  font-size: 0.8rem;
  box-shadow: 0 0.5rem 3rem var(--color-shadow);
  display: flex;
  align-items: center;

  animation: ${show ? contentShow : contentHide}
    500ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
`

const SeverityIcon: FC<{ severity: ToastSeverity }> = ({ severity }) => {
  const theme = useTheme()
  const fill = colorForSeverity(severity, theme)
  switch (severity) {
    case "error":
      return <ErrorIcon style={{ fill }} />
    case "info":
      return <Info style={{ fill }} />
    case "success":
      return <CheckCircle style={{ fill }} />
    case "warning":
      return <Warning style={{ fill }} />
  }
}

export const Toast: FC<ToastProps> = ({
  message,
  severity,
  onExited,
  action,
}) => {
  const exitDuration = action ? 8000 : 5000
  const compact = useIsCompact()
  const landscape = useIsLandscape()
  const [show, setShow] = useState(true)

  useEffect(() => {
    const timeout = setTimeout(() => setShow(false), exitDuration - 500)
    const timeout2 = setTimeout(onExited, exitDuration)
    return () => {
      clearTimeout(timeout)
      clearTimeout(timeout2)
    }
  })
  return createPortal(
    <div
      style={{
        position: "fixed",
        pointerEvents: "none",
        // Leave both the editing tools and playback controls clear in portrait.
        bottom:
          compact && !landscape
            ? "calc(7.25rem + env(safe-area-inset-bottom, 0px))"
            : "2rem",
        insetInline: compact ? "0.75rem" : 0,
        display: "flex",
      }}
    >
      <div
        role="status"
        style={{ pointerEvents: "auto" }}
        css={contentStyle(show)}
      >
        <SeverityIcon severity={severity} />
        <div style={{ width: "0.5rem" }} />
        <span>{message}</span>
        {action}
      </div>
    </div>,
    document.body,
  )
}

const colorForSeverity = (severity: ToastSeverity, theme: Theme) => {
  switch (severity) {
    case "error":
      return theme.redColor
    case "info":
      return theme.textColor
    case "success":
      return theme.greenColor
    case "warning":
      return theme.yellowColor
  }
}
