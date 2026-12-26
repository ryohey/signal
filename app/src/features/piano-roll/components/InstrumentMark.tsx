import styled from "@emotion/styled"
import type { TrackEventOf } from "@signal-app/core"
import type { ProgramChangeEvent } from "midifile-ts"
import { type FC, useState } from "react"
import { InstrumentIcon } from "../../../components/InstrumentIcon"
import type { TickTransform } from "../../../entities/transform/TickTransform"
import { observeDrag } from "../../../helpers/observeDrag"
import { useHistory } from "../../../hooks/useHistory"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { useTrackCallback } from "../../../hooks/useTrackCallback"
import { useTrackPatchAt } from "../../../hooks/useTrackPatch"
import { useTrackSelector } from "../../../hooks/useTrackSelector"
import { InstrumentBrowser } from "../../instrument-browser"
import { InstrumentName } from "../../track-list/components/InstrumentName"
import { usePianoRoll } from "../hooks/usePianoRoll"

const Container = styled.div`
  position: absolute;
  white-space: nowrap;
  background: var(--color-theme);
  color: var(--color-text);
  padding: 0.2em 0.5em;
  border-radius: 0 4px 4px 0;
  margin: 0.2em 0 0 0;
  box-shadow: 1px 1px 3px 0 rgba(0, 0, 0, 0.02);
  transition: opacity 0.1s ease;
  opacity: 0.5;
  max-width: 7rem;
  overflow: hidden;
  cursor: grab;

  &:hover {
    opacity: 1;
    max-width: none;
    overflow: visible;
  }
`

export const InstrumentMark: FC<{
  event: TrackEventOf<ProgramChangeEvent>
  transform: TickTransform
}> = ({ event, transform }) => {
  const [isOpenInstrumentBrowser, setIsOpenInstrumentBrowser] = useState(false)
  const { selectedTrackId } = usePianoRoll()
  const isRhythmTrack =
    useTrackSelector(selectedTrackId, (track) => track.isRhythmTrack) ?? false
  const removeProgramChange = useTrackCallback(
    selectedTrackId,
    (track, eventId: number) => track.removeProgramChange(eventId),
  )
  const getPatchPartIds = useTrackCallback(
    selectedTrackId,
    (track, eventId: number) => track.getPatchPartIds(eventId),
  )
  const dragProgramChange = useTrackCallback(
    selectedTrackId,
    (track, eventId: number, patchPartIds: readonly number[], tick: number) =>
      track.dragProgramChange(eventId, patchPartIds, tick),
  )
  const moveProgramChange = useTrackCallback(
    selectedTrackId,
    (
      track,
      eventId: number,
      patchPartIds: readonly number[],
      fromTick: number,
      toTick: number,
    ) => track.moveProgramChange(eventId, patchPartIds, fromTick, toTick),
  )
  const { bankMSB, bankLSB, sf1 } = useTrackPatchAt(selectedTrackId, event.tick)
  const { pushHistory } = useHistory()
  const { quantizeRound } = useQuantizer()

  const handleDoubleClick = () => {
    setIsOpenInstrumentBrowser(true)
  }

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault()
    pushHistory()
    removeProgramChange(event.id)
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) {
      return
    }
    e.stopPropagation()

    const startTick = event.tick
    // Taken once, so the drag does not pick up another program change's
    // bank select on a tick it passes
    const patchPartIds = getPatchPartIds(event.id) ?? []
    let currentTick = startTick
    let isChanged = false

    observeDrag(e.nativeEvent, {
      onMouseMove: (_e, delta) => {
        const deltaTick = transform.getTick(delta.x)
        const newTick = Math.max(0, quantizeRound(startTick + deltaTick))
        if (newTick === currentTick) {
          return
        }
        if (!isChanged) {
          isChanged = true
          pushHistory()
        }
        if (dragProgramChange(event.id, patchPartIds, newTick)) {
          currentTick = newTick
        }
      },
      // The bank of the mark and its neighbors is settled once here
      onMouseUp: () => {
        if (isChanged) {
          moveProgramChange(event.id, patchPartIds, startTick, currentTick)
        }
      },
    })
  }

  return (
    <>
      <Container
        style={{
          left: transform.getX(event.tick),
        }}
        onPointerDown={handlePointerDown}
        onDoubleClick={handleDoubleClick}
        onContextMenu={handleContextMenu}
      >
        <InstrumentIcon
          size={14}
          programNumber={event.value}
          isRhythmTrack={isRhythmTrack}
        />{" "}
        <InstrumentName
          programNumber={event.value}
          bankMSB={bankMSB}
          bankLSB={bankLSB}
          sf1={sf1}
          isRhythmTrack={isRhythmTrack}
        />
      </Container>
      <InstrumentBrowser
        isOpen={isOpenInstrumentBrowser}
        onOpenChange={setIsOpenInstrumentBrowser}
        trackId={selectedTrackId}
        targetEvent={event}
      />
    </>
  )
}
