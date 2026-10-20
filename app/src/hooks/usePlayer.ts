import type { LoopSetting } from "@signal-app/player"
import { useSyncExternalStore } from "react"
import { player } from "../services/services"
import { usePlayerCallback } from "./internal/usePlayerCallback"

export function usePlayer() {
  return {
    // Read at call time in handlers; use usePlayerPosition/useIsPlaying to render them
    getPosition: usePlayerCallback((player) => player.position),
    getIsPlaying: usePlayerCallback((player) => player.isPlaying),
    setPosition: usePlayerCallback((player, tick: number) => {
      player.position = tick
    }),
    playOrPause: player.playOrPause,
    play: player.play,
    stop: player.stop,
    reset: player.reset,
    setLoop: usePlayerCallback((player, loop: LoopSetting | null) => {
      player.loop = loop
    }),
    sendEvent: player.sendEvent,
    toggleEnableLoop: player.toggleEnableLoop,
    setLoopBegin: player.setLoopBegin,
    setLoopEnd: player.setLoopEnd,
    setCurrentTempo: usePlayerCallback((player, tempo: number) => {
      player.currentTempo = tempo
    }),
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

export function useIsPlaying() {
  return useSyncExternalStore(
    player.onIsPlayingChanged.subscribe,
    () => player.isPlaying,
  )
}

export function usePlayerLoop() {
  return useSyncExternalStore(player.onLoopChanged.subscribe, () => player.loop)
}
