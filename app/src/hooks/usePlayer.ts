import { getTickAtTime, type LoopSetting } from "@signal-app/player"
import { useLayoutEffect, useSyncExternalStore } from "react"
import { pauseForSeek, playOrPause } from "../actions/player"
import { player } from "../services/services"

// The tick that is heard now. During playback player.position is ahead of it, and
// it moves on without any notification.
export const getHeardTick = () =>
  getTickAtTime(player.timeline, performance.now())

export function usePlayer() {
  return {
    // Read at call time in handlers; use usePlayerPosition/useIsPlaying to render them
    getPosition: () => player.position,
    getIsPlaying: () => player.isPlaying,
    setPosition: (tick: number) => {
      player.position = tick
    },
    playOrPause: () => playOrPause({ player }),
    pauseForSeek: () => pauseForSeek({ player }),
    play: player.play,
    stop: player.stop,
    reset: player.reset,
    setLoop: (loop: LoopSetting | null) => {
      player.loop = loop
    },
    sendEvent: player.sendEvent,
    toggleEnableLoop: player.toggleEnableLoop,
    setLoopBegin: player.setLoopBegin,
    setLoopEnd: player.setLoopEnd,
    setCurrentTempo: (tempo: number) => {
      player.currentTempo = tempo
    },
    allSoundsOff: player.allSoundsOff,
    allSoundsOffChannel: player.allSoundsOffChannel,
    allSoundsOffExclude: player.allSoundsOffExclude,
  }
}

export function usePlayerPosition() {
  return useSyncExternalStore(
    player.onPositionChanged.subscribe,
    () => player.position,
  )
}

// Calls onTick with the tick that is heard now: when onTick changes, in every
// frame during playback, and when the position changes otherwise. It does not
// render the component, so use it to move an element directly.
export function useHeardTickEffect(onTick: (tick: number) => void) {
  const isPlaying = useIsPlaying()

  useLayoutEffect(() => {
    const update = () => onTick(getHeardTick())
    update()

    if (!isPlaying) {
      return player.onPositionChanged.subscribe(update)
    }

    let frame = 0
    const onFrame = () => {
      update()
      frame = requestAnimationFrame(onFrame)
    }
    frame = requestAnimationFrame(onFrame)
    return () => cancelAnimationFrame(frame)
  }, [onTick, isPlaying])
}

export function useIsPlaying() {
  return useSyncExternalStore(
    player.onIsPlayingChanged.subscribe,
    () => player.isPlaying,
  )
}

export function usePlayerLoop() {
  return useSyncExternalStore(player.onLoopChanged.subscribe, () => player.loop)
}
