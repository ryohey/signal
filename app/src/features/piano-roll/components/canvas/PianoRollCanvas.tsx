import { useTheme } from "@emotion/react"
import { Transform } from "@ryohey/webgl-react"
import { type FC, type MouseEventHandler, useEffect } from "react"
import { GLCanvas } from "../../../../components/GLCanvas/GLCanvas"
import { Beats } from "../../../../components/GLNodes/Beats"
import { PlaybackCursor } from "../../../../components/PlaybackCursor"
import { matrixFromTranslation } from "../../../../helpers/matrix"
import { useBeats } from "../../../../hooks/useBeats"
import { useContextMenu } from "../../../../hooks/useContextMenu"
import { useTickScroll } from "../../../../hooks/useTickScroll"
import { useChangeToolGesture } from "../../gestures/useChangeToolGesture"
import { useNoteMouseGesture } from "../../gestures/useNoteMouseGesture"
import { useKeyScroll } from "../../hooks/useKeyScroll"
import { usePianoRollGhostTrackIds } from "../../hooks/usePianoRoll"
import { usePianoRollTool } from "../../hooks/usePianoRollTool"
import { PianoSelectionContextMenu } from "../menus/PianoSelectionContextMenu"
import { GhostNotes } from "./GhostNotes"
import { Lines } from "./Lines"
import { NoteSelection } from "./NoteSelection"
import { Notes } from "./Notes"

export interface PianoRollCanvasProps {
  width: number
  height: number
}

export const PianoRollCanvas: FC<PianoRollCanvasProps> = ({
  width,
  height,
}) => {
  const tool = usePianoRollTool()
  const ghostTrackIds = usePianoRollGhostTrackIds()
  const beats = useBeats()
  const { setCanvasWidth, scrollLeft } = useTickScroll()
  const { scrollTop, setCanvasHeight } = useKeyScroll()

  const pointerDownHandler = useNoteMouseGesture()
  const changeToolGesture = useChangeToolGesture()

  const { onContextMenu, menuProps } = useContextMenu()

  const theme = useTheme()

  const handleContextMenu: MouseEventHandler = (e) => {
    // Ctrl + Click is used to copy the selected notes
    if (e.ctrlKey) {
      return
    }

    if (tool === "selection") {
      e.stopPropagation()
      onContextMenu(e)
      return
    }
  }

  useEffect(() => {
    setCanvasWidth(width)
  }, [width, setCanvasWidth])

  useEffect(() => {
    setCanvasHeight(height)
  }, [height, setCanvasHeight])

  const scrollXMatrix = matrixFromTranslation(-scrollLeft, 0)

  const scrollYMatrix = matrixFromTranslation(0, -scrollTop)

  const scrollXYMatrix = matrixFromTranslation(-scrollLeft, -scrollTop)

  return (
    <>
      <GLCanvas
        width={width}
        height={height}
        cursor={tool === "pencil" ? "auto" : "crosshair"}
        style={{
          backgroundColor: theme.editorBackgroundColor,
        }}
        onContextMenu={handleContextMenu}
        onPointerDown={pointerDownHandler}
        onMouseDown={changeToolGesture}
      >
        <Transform matrix={scrollYMatrix}>
          <Lines zIndex={0} />
        </Transform>
        <Transform matrix={scrollXMatrix}>
          <Beats height={height} beats={beats} zIndex={1} />
        </Transform>
        <Transform matrix={scrollXYMatrix}>
          {ghostTrackIds.map((trackId) => (
            <GhostNotes key={trackId} trackId={trackId} zIndex={2} />
          ))}
          <Notes zIndex={3} />
          <NoteSelection zIndex={4} />
        </Transform>
      </GLCanvas>
      <PlaybackCursor width={width} height={height} />
      <PianoSelectionContextMenu {...menuProps} />
    </>
  )
}
