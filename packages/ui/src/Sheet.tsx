import { css, keyframes } from "@emotion/react"
import { Content, Overlay, Portal, Root, Title } from "@radix-ui/react-dialog"
import { type FC, type ReactNode, useRef } from "react"
import { CloseMenuContext, ShowHotKeyContext } from "./Menu"

const slideUp = keyframes`
  from {
    transform: translateY(100%);
  }
`

const slideRight = keyframes`
  from {
    transform: translateX(-100%);
  }
`

const overlayStyle = css`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
`

const contentStyle = css`
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  max-height: 80%;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  background: var(--color-background);
  color: var(--color-text);
  border-radius: 1rem 1rem 0 0;
  box-shadow: 0 0 3rem var(--color-shadow);
  animation: ${slideUp} 200ms cubic-bezier(0.16, 1, 0.3, 1);
  outline: none;

  /* A phone in landscape has width to spare, but no height */
  @media (max-height: 479px) {
    top: 0;
    right: auto;
    width: 22rem;
    max-width: 100%;
    max-height: none;
    border-radius: 0 1rem 1rem 0;
    animation-name: ${slideRight};
  }

  /* Items large enough for a finger */
  li {
    min-height: 2.75rem;
    box-sizing: border-box;
    font-size: 0.9375rem;
  }
`

const titleStyle = {
  margin: 0,
  padding: "1rem 1rem 0.5rem",
  fontSize: "1rem",
  fontWeight: 600,
  flexShrink: 0,
} as const

const hiddenTitleStyle = {
  position: "absolute",
  width: 1,
  height: 1,
  margin: 0,
  overflow: "hidden",
  clipPath: "inset(50%)",
  whiteSpace: "nowrap",
} as const

export interface SheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  /** Leaves the title to screen readers. */
  isTitleHidden?: boolean
  children?: ReactNode
}

/**
 * Slides in from the edge of a small screen and leaves a part of the editor
 * visible. MenuItems in it close it, like in a Menu.
 */
export const Sheet: FC<SheetProps> = ({
  open,
  onOpenChange,
  title,
  isTitleHidden = false,
  children,
}) => {
  // Sheets open from buttons that never take the focus from the editor
  const previousActiveElement = useRef<Element | null>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  return (
    <Root open={open} onOpenChange={onOpenChange}>
      <Portal>
        <Overlay css={overlayStyle} />
        <Content
          ref={contentRef}
          css={contentStyle}
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            previousActiveElement.current = document.activeElement
            // Not the first item, which would show a focus ring
            e.preventDefault()
            contentRef.current?.focus()
          }}
          onCloseAutoFocus={() => {
            if (previousActiveElement.current instanceof HTMLElement) {
              previousActiveElement.current.focus()
            }
            previousActiveElement.current = null
          }}
        >
          <Title style={isTitleHidden ? hiddenTitleStyle : titleStyle}>
            {title}
          </Title>
          <CloseMenuContext value={() => onOpenChange(false)}>
            <ShowHotKeyContext value={false}>
              <div
                style={{
                  overflowY: "auto",
                  minHeight: 0,
                  padding: isTitleHidden ? "0.5rem 0" : 0,
                }}
              >
                {children}
              </div>
            </ShowHotKeyContext>
          </CloseMenuContext>
        </Content>
      </Portal>
    </Root>
  )
}
