import { useTheme } from "@emotion/react"
import Color from "color"
import ChevronDown from "mdi-react/ChevronDownIcon"
import type { FC, ReactNode } from "react"
import { PrimaryButton } from "./Button"
import { Menu, MenuItem } from "./Menu"

export interface DropdownAction {
  label: ReactNode
  onClick: () => void
  disabled?: boolean
}

export interface DropdownButtonProps {
  children: ReactNode
  actions: DropdownAction[]
  onClick?: () => void
  disabled?: boolean
}

export const DropdownButton: FC<DropdownButtonProps> = ({
  children,
  actions,
  onClick,
  disabled = false,
}) => {
  const theme = useTheme()
  return (
    <div style={{ position: "relative", display: "inline-flex" }}>
      <PrimaryButton
        style={{
          borderRadius: "0.2rem 0 0 0.2rem",
          borderRight: `1px solid ${Color(theme.themeColor).darken(0.3).hex()}`,
        }}
        onClick={onClick}
        disabled={disabled}
      >
        {children}
      </PrimaryButton>
      <Menu
        trigger={
          <PrimaryButton
            style={{
              borderRadius: "0 0.2rem 0.2rem 0",
              padding: "0.5rem",
              minWidth: "2rem",
              justifyContent: "center",
            }}
            disabled={disabled}
          >
            <ChevronDown style={{ width: "1rem", height: "1rem" }} />
          </PrimaryButton>
        }
      >
        {actions.map((action, index) => (
          <MenuItem
            key={`${action.label}-${index}`}
            onClick={action.onClick}
            disabled={action.disabled ?? false}
          >
            {action.label}
          </MenuItem>
        ))}
      </Menu>
    </div>
  )
}
