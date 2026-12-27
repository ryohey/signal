import { css, keyframes } from "@emotion/react"
import { Content, Overlay, Portal, Root, Title } from "@radix-ui/react-dialog"
import { CloseMenuContext } from "@signal-app/ui"
import type { FC, ReactNode } from "react"

const slideUp = keyframes`
  from { transform: translateY(100%); }
`

const slideRight = keyframes`
  from { transform: translateX(-100%); }
`

const overlayStyle = css`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.25);
`

const contentStyle = css`
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  margin: 0 auto;
  max-width: 30rem;
  max-height: 80%;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  background: var(--color-background);
  color: var(--color-text);
  border-radius: 1rem 1rem 0 0;
  box-shadow: 0 0 2rem var(--color-shadow);
  padding-bottom: env(safe-area-inset-bottom);
  animation: ${slideUp} 200ms cubic-bezier(0.16, 1, 0.3, 1);
  outline: none;

  /* a phone in landscape has width to spare, not height */
  @media (max-height: 479px) {
    top: 0;
    right: auto;
    margin: 0;
    width: 22rem;
    max-height: none;
    border-radius: 0 1rem 1rem 0;
    padding-top: 0.5rem;
    animation: ${slideRight} 200ms cubic-bezier(0.16, 1, 0.3, 1);
  }

  &::before {
    @media (max-height: 479px) {
      display: none;
    }
    content: "";
    flex-shrink: 0;
    width: 2.25rem;
    height: 0.25rem;
    border-radius: 1rem;
    margin: 0.5rem auto 0.25rem;
    background: var(--color-divider);
  }

  /* no keyboard, no shortcuts */
  li > div {
    display: none;
  }

  li {
    min-height: 2.75rem;
    box-sizing: border-box;
    font-size: 0.9375rem;
  }
`

const titleStyle = css`
  margin: 0;
  padding: 0.25rem 1rem 0.5rem;
  font-size: 1rem;
  font-weight: 600;
`

export const Sheet: FC<{
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  children: ReactNode
}> = ({ open, onOpenChange, title, children }) => (
  <Root open={open} onOpenChange={onOpenChange}>
    <Portal>
      <Overlay css={overlayStyle} />
      <Content css={contentStyle} aria-describedby={undefined}>
        <Title css={titleStyle}>{title}</Title>
        <CloseMenuContext value={() => onOpenChange(false)}>
          <div style={{ overflowY: "auto", minHeight: 0 }}>{children}</div>
        </CloseMenuContext>
      </Content>
    </Portal>
  </Root>
)
