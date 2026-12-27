import { css } from "@emotion/react"
import { Button } from "@signal-app/ui"
import type { FC } from "react"
import { Localized } from "../../../localize/useLocalization"

export type SettingRoute = "general" | "midi" | "soundfont" | "effects"
const routes: SettingRoute[] = ["general", "midi", "soundfont", "effects"]

const routeItemStyle = css`
  display: flex;
  font-size: 0.875rem;
  align-items: center;
  margin-bottom: 0.5rem;

  &[data-selected="true"] {
    background: var(--color-highlight);
  }
`

const containerStyle = css`
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  min-width: 12em;
  margin-right: 2rem;

  /* above the settings on a narrow screen */
  @media (max-width: 599px) {
    flex-direction: row;
    margin: 0 0 1rem;
    overflow-x: auto;

    > button {
      flex-shrink: 0;
      padding: 0 0.75rem;
      margin-bottom: 0;
    }
  }
`

const RouteName: FC<{ route: SettingRoute }> = ({ route }) => {
  switch (route) {
    case "general":
      return <Localized name="general" />
    case "midi":
      return <Localized name="midi" />
    case "soundfont":
      return <Localized name="soundfont" />
    case "effects":
      return <Localized name="effects" />
  }
}

export const SettingNavigation: FC<{
  route: SettingRoute
  onChange: (route: SettingRoute) => void
}> = ({ route, onChange }) => {
  return (
    <div css={containerStyle}>
      {routes.map((r) => (
        <Button
          css={routeItemStyle}
          key={r}
          data-selected={route === r}
          onClick={() => onChange(r)}
        >
          <RouteName key={r} route={r} />
        </Button>
      ))}
    </div>
  )
}
