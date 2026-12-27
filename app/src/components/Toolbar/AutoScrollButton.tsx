import styled from "@emotion/styled"
import { ToolbarButton, Tooltip } from "@signal-app/ui"
import KeyboardTab from "mdi-react/KeyboardTabIcon"
import type { FC } from "react"
import { useTickScroll } from "../../hooks/useTickScroll"
import { Localized } from "../../localize/useLocalization"

const AutoScrollIcon = styled(KeyboardTab)`
  width: 1.2rem;
  fill: currentColor;
`

export const AutoScrollButton: FC = () => {
  const { autoScroll, setAutoScroll } = useTickScroll()

  return (
    <Tooltip title={<Localized name="auto-scroll" />}>
      <ToolbarButton
        data-toolbar-action="autoScroll"
        onMouseDown={() => setAutoScroll((prev) => !prev)}
        selected={autoScroll}
      >
        <AutoScrollIcon />
      </ToolbarButton>
    </Tooltip>
  )
}
