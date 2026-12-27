import { css, keyframes } from "@emotion/react"
import styled from "@emotion/styled"
import {
  Content,
  Description,
  Overlay,
  Portal,
  type DialogProps as Props,
  Root,
  Title,
} from "@radix-ui/react-dialog"
import { type FC, useRef } from "react"

const overlayShow = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`

const contentShow = keyframes`
  from {
    opacity: 0;
    transform: translate(-50%, -48%) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
`

const StyledOverlay = styled(Overlay)`
  background-color: rgba(0, 0, 0, 0.3);
  position: fixed;
  inset: 0;
  animation: ${overlayShow} 150ms cubic-bezier(0.16, 1, 0.3, 1);
`

const StyledContent = styled(Content)`
  background-color: var(--color-background);
  border-radius: 0.5rem;
  box-shadow: 0 0.5rem 3rem var(--color-shadow);
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  margin-bottom: 1rem;
  max-width: 30rem;
  max-height: 85vh;
  padding: 1rem;
  animation: ${contentShow} 150ms cubic-bezier(0.16, 1, 0.3, 1);
  display: flex;
  flex-direction: column;
  pointer-events: auto;
  overflow: hidden;

  &:focus {
    outline: none;
  }
`

export type DialogProps = Props & {
  style?: React.CSSProperties | undefined
  // Pass `aria-describedby={undefined}` when the dialog has no DialogDescription
  "aria-describedby"?: string | undefined
}

export const Dialog: FC<DialogProps> = ({ children, style, ...props }) => {
  // Dialogs can open from editor shortcuts without a Radix trigger.
  const previousActiveElement = useRef<HTMLElement | null>(null)
  return (
    <Root {...props}>
      <Portal>
        <StyledOverlay />
        <StyledContent
          style={style}
          onOpenAutoFocus={() => {
            previousActiveElement.current =
              document.activeElement as HTMLElement
          }}
          onCloseAutoFocus={() => {
            previousActiveElement.current?.focus()
            previousActiveElement.current = null
          }}
          // Forward only when given, so Radix keeps its default otherwise
          {...("aria-describedby" in props
            ? { "aria-describedby": props["aria-describedby"] }
            : {})}
        >
          {children}
        </StyledContent>
      </Portal>
    </Root>
  )
}

const titleStyle = css`
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-text);
  margin: 0 0 1.5rem 0;
`

// Every dialog needs a DialogTitle so screen readers can announce it
export const DialogTitle = styled(Title)`
  ${titleStyle}
`

// Looks like DialogTitle, for headings inside a dialog that already has one
export const DialogSectionTitle = styled.div`
  ${titleStyle}
`

export const DialogDescription = styled(Description)`
  margin: 0;
`

export const DialogContent = styled.div`
  overflow-x: hidden;
  overflow-y: auto;
  margin-bottom: 1rem;
`

export const DialogActions = styled.div`
  display: flex;
  justify-content: flex-end;

  & > *:not(:last-child) {
    margin-right: 1rem;
  }
`
