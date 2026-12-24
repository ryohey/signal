import { Measure, type SongStore } from "@signal-app/core"
import { getTickAtTime, type Player } from "@signal-app/player"

export const stop = ({
  player,
}: {
  player: Pick<Player, "stop" | "position">
}) => {
  player.stop()
  player.position = 0
}

// Stays at the tick that was heard last, not at the end of what was scheduled
export const pause = ({
  player,
}: {
  player: Pick<Player, "stopAt" | "timeline">
}) => {
  player.stopAt(getTickAtTime(player.timeline, performance.now()))
}

export const playOrPause = ({
  player,
}: {
  player: Pick<Player, "isPlaying" | "play" | "stopAt" | "timeline">
}) => {
  if (player.isPlaying) {
    pause({ player })
  } else {
    player.play()
  }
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
