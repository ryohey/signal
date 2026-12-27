import type { FC } from "react"
import { EditMenuPortal } from "../../../components/Navigation/EditMenuPortal"
import { SelectionEditItems } from "../../../components/SelectionMenuItems"
import {
  useCopyTempoSelection,
  useCutTempoSelection,
  useDeleteTempoSelection,
  useDuplicateTempoSelection,
  usePasteTempoSelection,
  useSelectAllTempoEvents,
} from "../hooks/tempo"
import { useTempoEditor } from "../hooks/useTempoEditor"

export const TempoEditMenu: FC = () => {
  const { selectedEventIds } = useTempoEditor()
  const cutSelection = useCutTempoSelection()
  const copySelection = useCopyTempoSelection()
  const pasteSelection = usePasteTempoSelection()
  const deleteSelection = useDeleteTempoSelection()
  const duplicateSelection = useDuplicateTempoSelection()
  const selectAll = useSelectAllTempoEvents()
  const anySelectedEvents = selectedEventIds.length > 0

  return (
    <EditMenuPortal>
      <SelectionEditItems
        disabled={!anySelectedEvents}
        cut={cutSelection}
        copy={copySelection}
        paste={pasteSelection}
        remove={deleteSelection}
        duplicate={duplicateSelection}
        selectAll={selectAll}
      />
    </EditMenuPortal>
  )
}
