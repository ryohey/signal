import { TouchButton } from "@signal-app/ui"
import ResizeIcon from "mdi-react/ArrowExpandHorizontalIcon"
import HandIcon from "mdi-react/PanIcon"
import { useIsLandscape } from "../../hooks/useIsCompact"
import PencilIcon from "../../images/icons/pencil.svg"
import SelectionIcon from "../../images/icons/selection.svg"

const icons = {
  hand: <HandIcon />,
  pencil: <PencilIcon viewBox="16 16 96 96" />,
  resize: <ResizeIcon />,
  selection: <SelectionIcon viewBox="16 16 96 96" />,
}

type Tool = keyof typeof icons

export interface ToolButtonsProps<T extends Tool> {
  tools: readonly T[]
  value: T
  onSelect: (tool: T) => void
  disabledTools?: readonly T[]
}

/** The tools of an editor in the phone layout. */
export const ToolButtons = <T extends Tool>({
  tools,
  value,
  onSelect,
  disabledTools = [],
}: ToolButtonsProps<T>) => {
  const isLandscape = useIsLandscape()
  return (
    <div style={{ display: "flex" }}>
      {tools.map((tool) => (
        <TouchButton
          key={tool}
          data-toolbar-action={tool}
          selected={value === tool}
          disabled={disabledTools.includes(tool)}
          style={{ flexShrink: isLandscape ? 1 : 0 }}
          onClick={() => onSelect(tool)}
        >
          {icons[tool]}
        </TouchButton>
      ))}
    </div>
  )
}
