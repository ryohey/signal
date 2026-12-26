import styled from "@emotion/styled"
import { FocusScope } from "@radix-ui/react-focus-scope"
import { type FC, type ReactNode, useEffect, useState } from "react"
import { createPortal } from "react-dom"
import { MenuContextProvider } from "./Menu"

export const ContextMenuHotKey = styled.div`
  font-size: 0.9em;
  flex-grow: 1;
  text-align: right;
  color: var(--color-text-secondary);
  margin-left: 2em;
`

const Wrapper = styled.div`
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
`

const Content = styled.div`
  position: absolute;
  background: var(--color-background-secondary);
  border-radius: 0.5rem;
  box-shadow: 0 1rem 3rem var(--color-shadow);
  border: 1px solid var(--color-popup-border);
  padding: 0.5rem 0;
`

const List = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`

export interface ContextMenuProps {
  isOpen: boolean
  position: { x: number; y: number }
  handleClose: () => void
  // Called when the menu gives the focus back. Prevent the default to move the
  // focus somewhere else.
  onCloseAutoFocus?: (e: Event) => void
  children?: ReactNode
}

const estimatedWidth = 200

export const ContextMenu: FC<ContextMenuProps> = ({
  isOpen,
  handleClose,
  position,
  onCloseAutoFocus,
  children,
}) => {
  const [menuHeight, setMenuHeight] = useState(0)
  const listRef = (list: HTMLUListElement | null) => {
    if (list?.parentElement) {
      setMenuHeight(list.parentElement.offsetHeight)
    }
  }

  const onClickContent = (e: React.MouseEvent) => e.stopPropagation()

  // Menu cannot handle keydown while disabling focus, so we deal with global keydown event
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isOpen && e.key === "Escape") {
        handleClose()
      }
    }
    document.addEventListener("keydown", onKeyDown)

    return () => {
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [isOpen, handleClose])

  const contextValue = {
    onOpenChange: (open: boolean) => {
      if (!open) {
        handleClose()
      }
    },
  }

  if (!isOpen) {
    return <></>
  }

  // fix position to avoid placing menu outside of the screen
  const fixedX = Math.min(position.x, window.innerWidth - estimatedWidth)
  const fixedY = Math.max(
    0,
    Math.min(position.y, window.innerHeight - menuHeight),
  )

  return createPortal(
    <Wrapper onClick={handleClose}>
      <FocusScope onUnmountAutoFocus={(e) => onCloseAutoFocus?.(e)}>
        <Content style={{ left: fixedX, top: fixedY }} onClick={onClickContent}>
          <MenuContextProvider value={contextValue}>
            <List ref={listRef}>{children}</List>
          </MenuContextProvider>
        </Content>
      </FocusScope>
    </Wrapper>,
    document.body,
  )
}
