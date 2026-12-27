import { type FC, useState } from "react"
import { useTrackSelector } from "../../../hooks/useTrackSelector"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import { useSetTrackName } from "../hooks/useSetTrackName"
import { TrackName } from "./TrackName"

const inputStyle = {
  fontSize: "inherit",
  fontFamily: "inherit",
  border: "var(--color-divider) 1px solid",
  color: "inherit",
  height: "2rem",
  padding: "0 0.5rem",
  boxSizing: "border-box",
  borderRadius: 4,
  marginRight: "1em",
  background: "#00000017",
  outline: "none",
} as const

export const TrackNameInput: FC = () => {
  const { selectedTrackId } = usePianoRoll()
  const name = useTrackSelector(selectedTrackId, (track) => track.name)
  const setName = useSetTrackName(selectedTrackId)
  const [isEditing, setEditing] = useState(false)

  return (
    <>
      {isEditing ? (
        <input
          style={inputStyle}
          defaultValue={name}
          ref={(c) => c?.focus()}
          // to support IME we use onKeyPress instead of onKeyDown for capture Enter
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              setName(e.currentTarget.value)
              setEditing(false)
            }
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setEditing(false)
            }
          }}
          onBlur={() => setEditing(false)}
        />
      ) : (
        <span
          style={{
            fontWeight: "bold",
            marginRight: "2em",
            fontSize: "1rem",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            maxWidth: "14rem",
            minWidth: "3em",
          }}
          onDoubleClick={() => setEditing(true)}
        >
          <TrackName trackId={selectedTrackId} />
        </span>
      )}
    </>
  )
}
