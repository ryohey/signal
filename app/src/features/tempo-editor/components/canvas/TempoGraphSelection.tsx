import type { FC } from "react"
import { Selection } from "../../../../components/GLNodes/Selection"
import { TempoSelection } from "../../entities/TempoSelection"
import { useTempoEditor } from "../../hooks/useTempoEditor"
import { useTempoTransform } from "../../hooks/useTempoTransform"

export interface TempoGraphSelectionProps {
  zIndex: number
}

export const TempoGraphSelection: FC<TempoGraphSelectionProps> = ({
  zIndex,
}) => {
  const { selection } = useTempoEditor()
  const { transform } = useTempoTransform()

  const selectionRect =
    selection != null ? TempoSelection.getBounds(selection, transform) : null

  return <Selection rect={selectionRect} zIndex={zIndex} isActive={true} />
}
