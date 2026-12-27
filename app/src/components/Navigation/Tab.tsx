import { css } from "@emotion/react"
import type { ComponentProps, CSSProperties } from "react"

export const tabStyle = css`
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 0.5rem 1rem;
  font-size: 0.75rem;
  border-top: solid 0.1rem transparent;
  color: var(--color-text-secondary);
  cursor: pointer;
  -webkit-app-region: none;

  @media (max-width: 700px) {
    padding: 0.5rem 0.75rem;
  }

  &.active {
    color: var(--color-text);
    background: var(--color-background);
    border-top-color: var(--color-theme);
  }

  &:hover {
    background: var(--color-highlight);
  }
`

export const Tab = (props: ComponentProps<"div">) => (
  <div css={tabStyle} {...props} />
)

const tabTitleStyle = css`
  margin-left: 0.5rem;

  @media (max-width: 850px) {
    display: none;
  }
`

export const TabTitle = (props: ComponentProps<"span">) => (
  <span css={tabTitleStyle} {...props} />
)

const secondaryTabTitleStyle = css`
  margin-left: 0.5rem;

  @media (max-width: 1200px) {
    display: none;
  }
`

// For the tabs that give up their title first when the window gets narrow
export const SecondaryTabTitle = (props: ComponentProps<"span">) => (
  <span css={secondaryTabTitleStyle} {...props} />
)

export const IconStyle: CSSProperties = {
  width: "1.3rem",
  height: "1.3rem",
  fill: "currentColor",
}
