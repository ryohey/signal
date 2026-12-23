import { atom } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { MaxNoteNumber } from "../../../Constants"
import { tickScrollSlice } from "../../../hooks/useTickScroll"
import { KeyTransform } from "../../piano-roll/entities/KeyTransform"
import { NoteCoordTransform } from "../../piano-roll/entities/NoteCoordTransform"
import { trackScrollSlice } from "./useTrackScroll"

const bottomBorderWidth = 1

const arrangeNoteTransformSlice = atomSlice({
  state: {
    transform: atom(
      (get) =>
        new NoteCoordTransform(
          get(tickScrollSlice.state.transform),
          new KeyTransform(
            (get(trackScrollSlice.state.trackHeight) - bottomBorderWidth) /
              MaxNoteNumber,
            MaxNoteNumber,
          ),
        ),
    ),
  },
})

export const useArrangeNoteTransform = () =>
  useAtomSlice(arrangeNoteTransformSlice)
