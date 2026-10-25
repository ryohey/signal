import { Measure, type SongStore } from "@signal-app/core"
import type { Player } from "@signal-app/player"

export const stop = ({
  player,
}: {
  player: Pick<Player, "stop" | "position">
}) => {
  player.stop()
  player.position = 0
}

export const rewindOneBar = ({
  player,
  songStore,
}: {
  player: Pick<Player, "position">
  songStore: Pick<SongStore, "song">
}) => {
  const { song } = songStore
  player.position = Measure.getPreviousMeasureTick(
    song.measures,
    player.position,
    song.timebase,
  )
}

export const fastForwardOneBar = ({
  player,
  songStore,
}: {
  player: Pick<Player, "position">
  songStore: Pick<SongStore, "song">
}) => {
  const { song } = songStore
  player.position = Measure.getNextMeasureTick(
    song.measures,
    player.position,
    song.timebase,
  )
}
