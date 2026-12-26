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

/**
 * Pauses while the position is moved by hand, so that nothing is heard on the
 * way. Call the returned function to go on playing, if it was playing before.
 */
export const pauseForSeek = ({
  player,
}: {
  player: Pick<
    Player,
    | "isPlaying"
    | "play"
    | "stopAt"
    | "timeline"
    | "disableSeek"
    | "onIsPlayingChanged"
  >
}): (() => void) => {
  // While recording the position cannot be moved, so playback goes on
  if (!player.isPlaying || player.disableSeek) {
    return () => {}
  }

  let isPaused = false
  let isFinished = false
  const resume = () => {
    if (!player.isPlaying) {
      player.play()
    }
  }

  // The player stops a moment later, which can be after the seek is finished
  const unsubscribe = player.onIsPlayingChanged.subscribe(() => {
    unsubscribe()
    isPaused = true
    if (isFinished) {
      // The player is still in the middle of stopping
      queueMicrotask(resume)
    }
  })
  pause({ player })

  return () => {
    isFinished = true
    if (isPaused) {
      resume()
    }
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
