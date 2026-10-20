import type { Player } from "@signal-app/player"
import { player } from "../../services/services"

// Passes the player at call time, so handlers read the current position and
// state without subscribing to them during render.
// The callback should depend only on the player and its arguments.
export function usePlayerCallback<A extends unknown[], R>(
  callback: (player: Player, ...args: A) => R,
): (...args: A) => R {
  return (...args) => callback(player, ...args)
}
