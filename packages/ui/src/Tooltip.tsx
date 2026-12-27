import { useTheme } from "@emotion/react"
import {
  Content,
  Portal,
  Provider,
  Root,
  type TooltipContentProps,
  type TooltipProviderProps,
  Trigger,
} from "@radix-ui/react-tooltip"
import Color from "color"
import type { FC, ReactNode } from "react"

export type TooltipProps = TooltipProviderProps & {
  title: ReactNode
  side?: TooltipContentProps["side"]
}

export const Tooltip: FC<TooltipProps> = ({
  children,
  title,
  side = "bottom",
  ...props
}) => {
  const theme = useTheme()
  return (
    <Provider {...props}>
      <Root>
        <Trigger asChild>{children}</Trigger>
        <Portal>
          <Content
            style={{
              background: Color(theme.backgroundColor).darken(0.2).hex(),
              color: "var(--color-text-secondary)",
              padding: "0.5rem",
              borderRadius: "0.5rem",
              boxShadow: "0 1rem 3rem var(--color-shadow)",
            }}
            side={side}
            sideOffset={5}
          >
            {title}
          </Content>
        </Portal>
      </Root>
    </Provider>
  )
}
