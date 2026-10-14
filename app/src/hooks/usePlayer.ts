import type { LoopSetting, Player } from "@signal-app/player"
import { useSyncExternalStore } from "react"
import { useStores } from "./useStores"

// The compiler rejects assigning to a value returned from a hook (useStores),
// so the setters are plain functions that take the player.
const setPosition = (player: Player, tick: number) => {
  player.position = tick
}

const setLoop = (player: Player, loop: LoopSetting | null) => {
  player.loop = loop
}

const setCurrentTempo = (player: Player, tempo: number) => {
  player.currentTempo = tempo
}

export function usePlayer() {
  const { player } = useStores()

  return {
    setPosition: (tick: number) => setPosition(player, tick),
    playOrPause: player.playOrPause,
    play: player.play,
    stop: player.stop,
    reset: player.reset,
    setLoop: (loop: LoopSetting | null) => setLoop(player, loop),
    sendEvent: player.sendEvent,
    toggleEnableLoop: player.toggleEnableLoop,
    setLoopBegin: player.setLoopBegin,
    setLoopEnd: player.setLoopEnd,
    setCurrentTempo: (tempo: number) => setCurrentTempo(player, tempo),
    allSoundsOff: player.allSoundsOff,
    allSoundsOffChannel: player.allSoundsOffChannel,
    allSoundsOffExclude: player.allSoundsOffExclude,
  }
}

export function usePlayerPosition() {
  const { player } = useStores()
  return useSyncExternalStore(
    player.onPositionChanged.subscribe,
    () => player.position,
  )
}

export function useIsPlaying() {
  const { player } = useStores()
  return useSyncExternalStore(
    player.onIsPlayingChanged.subscribe,
    () => player.isPlaying,
  )
}

export function usePlayerLoop() {
  const { player } = useStores()
  return useSyncExternalStore(player.onLoopChanged.subscribe, () => player.loop)
}
