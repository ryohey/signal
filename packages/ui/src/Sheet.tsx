import { css, keyframes } from "@emotion/react"
import { Content, Overlay, Portal, Root, Title } from "@radix-ui/react-dialog"
import {
  type FC,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from "react"
import { CloseMenuContext, ShowHotKeyContext } from "./Menu"
import { observeSwipe } from "./observeSwipe"

// A phone in landscape has width to spare, but no height
const LANDSCAPE = "(max-height: 479px)"
const EASING = "200ms cubic-bezier(0.16, 1, 0.3, 1)"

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

// These start where a finger has left the sheet
const slideDown = keyframes`
  to {
    transform: translateY(100%);
  }
`

const slideLeft = keyframes`
  to {
    transform: translateX(-100%);
  }
`

const fadeIn = keyframes`
  from {
    opacity: 0;
  }
`

const fadeOut = keyframes`
  to {
    opacity: 0;
  }
`

const overlayStyle = css`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.3);
  animation: ${fadeIn} ${EASING};

  &[data-state="closed"] {
    animation: ${fadeOut} 200ms ease-out forwards;
  }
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
  animation: ${slideUp} ${EASING};
  outline: none;

  &[data-state="closed"] {
    animation: ${slideDown} 200ms ease-out forwards;
    /* A second tap would choose the item again */
    pointer-events: none !important;
  }

  /* Shows that it can be pulled down */
  &::before {
    content: "";
    position: absolute;
    top: 0.375rem;
    left: 50%;
    width: 2.25rem;
    height: 0.25rem;
    margin-left: -1.125rem;
    border-radius: 999px;
    background: var(--color-text-tertiary);
  }

  @media ${LANDSCAPE} {
    top: 0;
    right: auto;
    width: 22rem;
    max-width: 100%;
    max-height: none;
    border-radius: 0 1rem 1rem 0;
    animation-name: ${slideRight};

    &[data-state="closed"] {
      animation-name: ${slideLeft};
    }

    &::before {
      content: none;
    }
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

const move = (
  { content, overlay }: { content: HTMLElement; overlay: HTMLElement },
  {
    transition,
    transform,
    opacity,
  }: { transition: string; transform: string; opacity: string },
) => {
  content.style.transition = transition
  content.style.transform = transform
  overlay.style.transition = transition
  overlay.style.opacity = opacity
}

const followFinger = (
  content: HTMLElement,
  overlay: HTMLElement,
  onClose: () => void,
) => {
  const elements = { content, overlay }
  return observeSwipe(content, {
    getDirection: () =>
      window.matchMedia(LANDSCAPE).matches ? "left" : "down",
    onMove: (distance, size, direction) => {
      // It may still be on its way in
      for (const element of [content, overlay]) {
        for (const animation of element.getAnimations()) {
          animation.finish()
        }
      }
      move(elements, {
        transition: "none",
        transform:
          direction === "down"
            ? `translateY(${distance}px)`
            : `translateX(${-distance}px)`,
        opacity: `${1 - distance / size}`,
      })
    },
    onEnd: (isClosed) => {
      if (isClosed) {
        onClose()
      } else {
        move(elements, {
          transition: `all ${EASING}`,
          transform: "",
          opacity: "",
        })
      }
    },
  })
}

/** Lets a finger move the sheet back to the edge it came from. */
const useSwipeToClose = (open: boolean, onClose: () => void) => {
  const [content, setContent] = useState<HTMLElement | null>(null)
  const [overlay, setOverlay] = useState<HTMLElement | null>(null)
  const close = useEffectEvent(onClose)

  useEffect(() => {
    if (content === null || overlay === null) {
      return
    }
    return followFinger(content, overlay, () => close())
  }, [content, overlay])

  // Opened again before it was gone
  useLayoutEffect(() => {
    if (open && content !== null && overlay !== null) {
      move({ content, overlay }, { transition: "", transform: "", opacity: "" })
    }
  }, [open, content, overlay])

  return { setContent, setOverlay }
}

/**
 * Slides in from the edge of a small screen and leaves a part of the editor
 * visible. MenuItems in it close it, like in a Menu, and so does a swipe.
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
  const { setContent, setOverlay } = useSwipeToClose(open, () =>
    onOpenChange(false),
  )
  return (
    <Root open={open} onOpenChange={onOpenChange}>
      <Portal>
        <Overlay ref={setOverlay} css={overlayStyle} />
        <Content
          ref={setContent}
          css={contentStyle}
          aria-describedby={undefined}
          onOpenAutoFocus={(e) => {
            previousActiveElement.current = document.activeElement
            // Not the first item, which would show a focus ring
            e.preventDefault()
            if (e.currentTarget instanceof HTMLElement) {
              e.currentTarget.focus()
            }
          }}
          onCloseAutoFocus={(e) => {
            // An item may have opened a dialog, which has the focus by now
            e.preventDefault()
            if (
              document.activeElement === document.body &&
              previousActiveElement.current instanceof HTMLElement
            ) {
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
                  overscrollBehavior: "contain",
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
