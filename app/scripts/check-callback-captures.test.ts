import { mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { API } from "typescript/sync"
import { describe, expect, it } from "vitest"
import { findCallbackCaptures } from "./check-callback-captures.mjs"

const header = `
declare function useSongCallback<A extends unknown[], R>(
  callback: (song: { name: string; tracks: number[] }, ...args: A) => R,
): (...args: A) => R
declare function useStores(): { player: { stop(): void } }
declare function useTrackEditor<A extends unknown[], E>(
  trackId: number,
  factory: (track: { id: number }, ...args: A) => E,
  ...args: A
): E | undefined
`

const capturedNames = (source: string) => {
  const dir = mkdtempSync(path.join(tmpdir(), "check-callback-captures-"))
  const file = path.join(dir, "fixture.ts")
  writeFileSync(file, header + source)
  using api = new API()
  using program = api.createProgram([file], { strict: true, noEmit: true })
  return findCallbackCaptures(program).map((r: { name: string }) => r.name)
}

// Each fixture starts a TypeScript compiler process.
describe("findCallbackCaptures", { timeout: 30_000 }, () => {
  it("allows the song, arguments, module scope, and globals", () => {
    expect(
      capturedNames(`
        type Id = number
        const MODULE_CONST = 1
        function moduleHelper(name: string) { return name }
        export function useCase() {
          return [
            useSongCallback((song) => moduleHelper(song.name)),
            useSongCallback((song, id: Id) => song.tracks[id] + MODULE_CONST),
            useSongCallback((song) => Math.max(...song.tracks)),
            useSongCallback((song) => {
              const tracks = song.tracks
              return { tracks, count: tracks.length }
            }),
            useSongCallback(moduleHelper),
          ]
        }
      `),
    ).toEqual([])
  })

  it("reports variables from the enclosing function", () => {
    expect(
      capturedNames(`
        export function useCase(trackId: number) {
          const { player } = useStores()
          const LOCAL_CONST = 3
          const local = { x: 1 }
          return [
            useSongCallback((song) => song.tracks[trackId]),
            useSongCallback(() => player.stop()),
            useSongCallback(() => LOCAL_CONST),
            useSongCallback(() => ({ local })),
          ]
        }
      `),
    ).toEqual(["trackId", "player", "LOCAL_CONST", "local"])
  })

  it("reports a callback declared in the enclosing function", () => {
    expect(
      capturedNames(`
        export function useCase() {
          const callback = (song: { name: string }) => song.name
          return useSongCallback(callback)
        }
      `),
    ).toEqual(["callback"])
  })

  it("reports each captured name once per callback", () => {
    expect(
      capturedNames(`
        export function useCase(n: number) {
          return useSongCallback(() => n + n)
        }
      `),
    ).toEqual(["n"])
  })

  it("checks only the callback argument of each hook", () => {
    expect(
      capturedNames(`
        const createEditor = (track: { id: number }, type: string) => ({ track, type })
        export function useCase(trackId: number, type: string) {
          return [
            useTrackEditor(trackId, createEditor, type),
            useTrackEditor(trackId, (track) => createEditor(track, type)),
          ]
        }
      `),
    ).toEqual(["type"])
  })
})
