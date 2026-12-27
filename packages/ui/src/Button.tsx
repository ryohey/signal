import { css, type Theme } from "@emotion/react"
import Color from "color"
import type { ComponentProps } from "react"

export const buttonStyle = (theme: Theme) => css`
  display: flex;
  align-items: center;
  background: transparent;
  border: none;
  border-radius: 0.2rem;
  color: var(--color-text);
  padding: 0.5rem 1rem;
  cursor: pointer;
  height: 2rem;
  outline: none;
  font-size: 0.8rem;

  &:hover {
    background: var(--color-highlight);
  }
  &:active {
    background: ${Color(theme.secondaryBackgroundColor).lighten(0.1).hex()};
  }
`

export const Button = (props: ComponentProps<"button">) => (
  <button type="button" css={buttonStyle} {...props} />
)

const primaryButtonStyle = (theme: Theme) => css`
  background: var(--color-theme);
  color: var(--color-on-surface);

  &:hover {
    background: ${Color(theme.themeColor).darken(0.1).hex()};
  }
  &:active {
    background: ${Color(theme.themeColor).darken(0.2).hex()};
  }
`

export const PrimaryButton = (props: ComponentProps<typeof Button>) => (
  <Button css={primaryButtonStyle} {...props} />
)
