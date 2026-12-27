import { css, keyframes } from "@emotion/react"
import {
  Content,
  Description,
  Overlay,
  Portal,
  type DialogProps as Props,
  Root,
  Title,
} from "@radix-ui/react-dialog"
import { type ComponentProps, type CSSProperties, type FC, useRef } from "react"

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

const overlayStyle = css`
  background-color: rgba(0, 0, 0, 0.3);
  position: fixed;
  inset: 0;
  animation: ${overlayShow} 150ms cubic-bezier(0.16, 1, 0.3, 1);
`

const contentStyle = css`
  background-color: var(--color-background);
  border-radius: 0.5rem;
  box-shadow: 0 0.5rem 3rem var(--color-shadow);
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  margin-bottom: 1rem;
  max-width: min(30rem, 100vw - 4rem);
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

// Leaves a margin on a phone, for the sizes that suit a larger screen
const fitToScreen = ({
  width,
  minWidth,
  maxWidth,
  ...style
}: CSSProperties) => {
  const fit = (size: CSSProperties["width"]) =>
    typeof size === "string" ? `min(${size}, 100vw - 4rem)` : size
  return {
    ...style,
    width: fit(width),
    minWidth: fit(minWidth),
    maxWidth: fit(maxWidth),
  }
}

export type DialogProps = Props & {
  style?: CSSProperties | undefined
  // Pass `aria-describedby={undefined}` when the dialog has no DialogDescription
  "aria-describedby"?: string | undefined
}

export const Dialog: FC<DialogProps> = ({ children, style, ...props }) => {
  // Dialogs can open from editor shortcuts without a Radix trigger.
  const previousActiveElement = useRef<HTMLElement | null>(null)
  return (
    <Root {...props}>
      <Portal>
        <Overlay css={overlayStyle} />
        <Content
          css={contentStyle}
          style={style && fitToScreen(style)}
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
        </Content>
      </Portal>
    </Root>
  )
}

const titleStyle = {
  fontSize: "1.25rem",
  fontWeight: 600,
  color: "var(--color-text)",
  margin: "0 0 1.5rem 0",
}

// Every dialog needs a DialogTitle so screen readers can announce it
export const DialogTitle = ({
  style,
  ...props
}: ComponentProps<typeof Title>) => (
  <Title style={{ ...titleStyle, ...style }} {...props} />
)

// Looks like DialogTitle, for headings inside a dialog that already has one
export const DialogSectionTitle = ({
  style,
  ...props
}: ComponentProps<"div">) => (
  <div style={{ ...titleStyle, ...style }} {...props} />
)

export const DialogDescription = ({
  style,
  ...props
}: ComponentProps<typeof Description>) => (
  <Description {...props} style={{ margin: 0, ...style }} />
)

export const DialogContent = ({ style, ...props }: ComponentProps<"div">) => (
  <div
    {...props}
    style={{
      overflowX: "hidden",
      overflowY: "auto",
      marginBottom: "1rem",
      ...style,
    }}
  />
)

const dialogActionsStyle = css`
  display: flex;
  justify-content: flex-end;

  & > *:not(:last-child) {
    margin-right: 1rem;
  }
`

export const DialogActions = (props: ComponentProps<"div">) => (
  <div css={dialogActionsStyle} {...props} />
)
