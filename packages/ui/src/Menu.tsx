import { css, keyframes } from "@emotion/react"
import {
  Content,
  Portal,
  Root,
  Sub,
  SubContent,
  SubTrigger,
  Trigger,
} from "@radix-ui/react-dropdown-menu"
import { FocusScope } from "@radix-ui/react-focus-scope"
import type { ComponentProps } from "react"
import React, {
  type FC,
  type PropsWithChildren,
  use,
  useRef,
  useState,
} from "react"

export type MenuProps = PropsWithChildren<{
  onOpenChange?: (open: boolean) => void
  trigger: React.ReactNode
  // Called when the menu gives the focus back. Prevent the default to move the
  // focus somewhere else.
  onCloseAutoFocus?: (e: Event) => void
}>

// Off where there is no keyboard
export const ShowHotKeyContext = React.createContext(true)

export const CloseMenuContext = React.createContext<(() => void) | null>(null)

const listStyle = {
  listStyle: "none",
  padding: 0,
  margin: 0,
  outline: "none",
} as const

export const Menu: FC<MenuProps> = ({
  trigger,
  children,
  onOpenChange,
  onCloseAutoFocus: onCloseAutoFocusProp,
}) => {
  const [open, setOpen] = useState(false)
  // Element focused before the menu opened. Radix tries to focus the trigger
  // on close, but triggers are often non-focusable elements, which leaves
  // focus on document.body and breaks keyboard shortcuts bound to containers.
  const previouslyFocusedRef = useRef<HTMLElement | null>(null)

  const handleOpenChange = (open: boolean) => {
    if (open && document.activeElement instanceof HTMLElement) {
      previouslyFocusedRef.current = document.activeElement
    }
    setOpen(open)
    onOpenChange?.(open)
  }

  const onCloseAutoFocus = (e: Event) => {
    const element = previouslyFocusedRef.current
    previouslyFocusedRef.current = null
    onCloseAutoFocusProp?.(e)
    if (e.defaultPrevented) {
      return
    }
    if (element?.isConnected && element !== document.body) {
      e.preventDefault()
      element.focus()
    }
  }

  return (
    <Root open={open} onOpenChange={handleOpenChange}>
      <Trigger asChild>{trigger}</Trigger>

      <Portal>
        <Content
          style={{
            minWidth: "8rem",
            background: "var(--color-background-secondary)",
            borderRadius: "0.5rem",
            boxShadow: "0 1rem 3rem var(--color-shadow)",
            border: "1px solid var(--color-popup-border)",
            margin: "0 1rem",
            padding: "0.5rem 0",
            outline: "none",
          }}
          onCloseAutoFocus={onCloseAutoFocus}
        >
          <FocusScope asChild>
            <CloseMenuContext value={() => handleOpenChange(false)}>
              <ul style={listStyle}>{children}</ul>
            </CloseMenuContext>
          </FocusScope>
        </Content>
      </Portal>
    </Root>
  )
}

const liStyle = css`
  font-size: 0.8rem;
  color: var(--color-text);
  display: flex;
  align-items: center;
  padding: 0.5rem 1rem;
  cursor: pointer;

  &:hover {
    background: var(--color-highlight);
  }

  &[data-disabled="true"] {
    color: var(--color-text-secondary);
    pointer-events: none;

    &:hover {
      background: transparent;
    }
  }
`

export interface MenuItemProps {
  children: React.ReactNode
  onClick?: (e: React.MouseEvent) => void
  disabled?: boolean
}

export const MenuItem: FC<MenuItemProps> = ({
  children,
  onClick,
  disabled = false,
}) => {
  const close = use(CloseMenuContext)
  const handleClick = (e: React.MouseEvent) => {
    if (!disabled && onClick) {
      onClick(e)
      close?.()
    }
  }
  return (
    <li css={liStyle} data-disabled={disabled} onClick={handleClick}>
      {children}
    </li>
  )
}

export const MenuDivider = ({ style, ...props }: ComponentProps<"hr">) => (
  <hr
    {...props}
    style={{
      border: "none",
      borderTop: "1px solid var(--color-divider)",
      ...style,
    }}
  />
)

const showSubMenu = keyframes`
  from {
    opacity: 0;
    transform: translateX(var(--submenu-offset));
  }
`

const subContentStyle = css`
  min-width: 8rem;
  --submenu-offset: 2px;
  animation-name: ${showSubMenu};
  animation-duration: 400ms;
  animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);

  &[data-side="left"] {
    --submenu-offset: -2px;
  }

  background: var(--color-background-secondary);
  border-radius: 0.5rem;
  box-shadow: 0 1rem 3rem var(--color-shadow);
  border: 1px solid var(--color-popup-border);
  padding: 0.5rem 0;
`

export const SubMenu: FC<Pick<MenuProps, "trigger" | "children">> = ({
  trigger,
  children,
}) => {
  return (
    <Sub>
      <SubTrigger style={{ outline: "none" }}>{trigger}</SubTrigger>
      <Portal>
        <SubContent css={subContentStyle} sideOffset={-4} alignOffset={-4}>
          <ul style={listStyle}>{children}</ul>
        </SubContent>
      </Portal>
    </Sub>
  )
}

export const MenuHotKey = ({ style, ...props }: ComponentProps<"div">) => {
  if (!use(ShowHotKeyContext)) {
    return null
  }
  return (
    <div
      {...props}
      style={{
        fontSize: "0.9em",
        flexGrow: "1",
        textAlign: "right",
        color: "var(--color-text-secondary)",
        marginLeft: "2em",
        ...style,
      }}
    />
  )
}
