import { keyframes } from "@emotion/react"
import styled from "@emotion/styled"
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
import React, {
  type FC,
  type PropsWithChildren,
  use,
  useRef,
  useState,
} from "react"

export type MenuProps = PropsWithChildren<{
  open?: boolean
  onOpenChange?: (open: boolean) => void
  trigger: React.ReactNode
  // Called when the menu gives the focus back. Prevent the default to move the
  // focus somewhere else.
  onCloseAutoFocus?: (e: Event) => void
}>

export interface MenuContextValue {
  onOpenChange(open: boolean): void
}

const MenuContext = React.createContext<MenuContextValue | undefined>(undefined)
export const MenuContextProvider = MenuContext

export const useMenuContext = () => use(MenuContext)

const StyledContent = styled(Content)`
  min-width: 8rem;
  background: var(--color-background-secondary);
  border-radius: 0.5rem;
  box-shadow: 0 1rem 3rem var(--color-shadow);
  border: 1px solid var(--color-popup-border);
  margin: 0 1rem;
  padding: 0.5rem 0;
  outline: none;
`

const List = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  outline: none;
`

export const Menu: FC<MenuProps> = ({
  trigger,
  children,
  open: controlledOpen,
  onOpenChange,
  onCloseAutoFocus: onCloseAutoFocusProp,
}) => {
  // MenuItem closes the menu through MenuContext rather than Radix, so the
  // open state must be held here when the caller does not control it.
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen
  // Element focused before the menu opened. Radix tries to focus the trigger
  // on close, but triggers are often non-focusable elements, which leaves
  // focus on document.body and breaks keyboard shortcuts bound to containers.
  const previouslyFocusedRef = useRef<HTMLElement | null>(null)

  const handleOpenChange = (open: boolean) => {
    if (open && document.activeElement instanceof HTMLElement) {
      previouslyFocusedRef.current = document.activeElement
    }
    if (!isControlled) {
      setUncontrolledOpen(open)
    }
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

  const contextValue: MenuContextValue = {
    onOpenChange: handleOpenChange,
  }

  return (
    <Root open={open} onOpenChange={handleOpenChange}>
      <Trigger asChild>{trigger}</Trigger>

      <Portal>
        <StyledContent onCloseAutoFocus={onCloseAutoFocus}>
          <FocusScope asChild>
            <MenuContextProvider value={contextValue}>
              <List>{children}</List>
            </MenuContextProvider>
          </FocusScope>
        </StyledContent>
      </Portal>
    </Root>
  )
}

const StyledLi = styled.li`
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
  const contextValue = useMenuContext()
  const handleClick = (e: React.MouseEvent) => {
    if (!disabled && onClick) {
      onClick(e)
      contextValue?.onOpenChange(false)
    }
  }
  return (
    <StyledLi data-disabled={disabled} onClick={handleClick}>
      {children}
    </StyledLi>
  )
}

export const MenuDivider = styled.hr`
  border: none;
  border-top: 1px solid var(--color-divider);
`

const slideUpAndFade = keyframes`
	from {
		opacity: 0;
		transform: translateY(2px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
`

const slideRightAndFade = keyframes`
	from {
		opacity: 0;
		transform: translateX(-2px);
	}
	to {
		opacity: 1;
		transform: translateX(0);
	}
`

const slideDownAndFade = keyframes`
	from {
		opacity: 0;
		transform: translateY(-2px);
	}
	to {
		opacity: 1;
		transform: translateY(0);
	}
`

const slideLeftAndFade = keyframes`
	from {
		opacity: 0;
		transform: translateX(2px);
	}
	to {
		opacity: 1;
		transform: translateX(0);
	}
`

const StyledSubContent = styled(SubContent)`
  min-width: 8rem;
  border-radius: 6px;
  box-shadow:
    0px 10px 38px -10px rgba(22, 23, 24, 0.35),
    0px 10px 20px -15px rgba(22, 23, 24, 0.2);
  animation-duration: 400ms;
  animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1);
  will-change: transform, opacity;

  &[data-side="top"] {
    animation-name: ${slideDownAndFade};
  }
  &[data-side="bottom"] {
    animation-name: ${slideUpAndFade};
  }
  $[data-side="left"] {
    animation-name: ${slideRightAndFade};
  }
  &[data-side="right"] {
    animation-name: ${slideLeftAndFade};
  }

  background: var(--color-background-secondary);
  border-radius: 0.5rem;
  box-shadow: 0 1rem 3rem var(--color-shadow);
  border: 1px solid var(--color-popup-border);
  padding: 0.5rem 0;
`

const StyledSubTrigger = styled(SubTrigger)`
  outline: none;
`

// New SubMenu component using Radix's Sub, SubTrigger, and SubContent
export const SubMenu: FC<Pick<MenuProps, "trigger" | "children">> = ({
  trigger,
  children,
}) => {
  return (
    <Sub>
      <StyledSubTrigger>{trigger}</StyledSubTrigger>
      <Portal>
        <StyledSubContent sideOffset={-4} alignOffset={-4}>
          <List>{children}</List>
        </StyledSubContent>
      </Portal>
    </Sub>
  )
}

export const MenuHotKey = styled.div`
  font-size: 0.9em;
  flex-grow: 1;
  text-align: right;
  color: var(--color-text-secondary);
  margin-left: 2em;
`
