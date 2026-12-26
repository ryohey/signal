import { Beat, type Measure } from "@signal-app/core"
import { noteNameWithOctString } from "../../../helpers/noteNumberString"
import type { Theme } from "../../../theme/Theme"
import type { PianoKey } from "../entities/KeyboardLayout"
import type { VerticalNote } from "../entities/VerticalTrack"
import type { VerticalNoteColors } from "../hooks/useVerticalNoteColors"

export interface VerticalScene {
  readonly width: number
  readonly height: number
  readonly keyboardHeight: number
  readonly pixelsPerTick: number
  readonly keys: readonly PianoKey[]
  readonly tracks: readonly {
    readonly notes: readonly VerticalNote[]
    readonly colors: VerticalNoteColors
  }[]
  readonly measures: Measure[]
  readonly timebase: number
  readonly theme: Theme
}

const NOTE_RADIUS = 4
const MIN_NOTE_HEIGHT = 3
const MIN_BEAT_HEIGHT = 12
const MIN_LABELED_KEY_WIDTH = 14
const BLACK_KEY_HEIGHT = 0.63

/** Draws the notes that fall on the keyboard, as they are at the tick. */
export const drawVerticalView = (
  ctx: CanvasRenderingContext2D,
  scene: VerticalScene,
  tick: number,
) => {
  ctx.clearRect(0, 0, scene.width, scene.height)
  drawLanes(ctx, scene)
  drawBeats(ctx, scene, tick)
  const playingKeys = drawNotes(ctx, scene, tick)
  drawKeyboard(ctx, scene, playingKeys)
}

const drawLanes = (ctx: CanvasRenderingContext2D, scene: VerticalScene) => {
  const { theme, width, height, keyboardHeight, keys } = scene
  const laneHeight = height - keyboardHeight

  ctx.fillStyle = theme.pianoWhiteKeyLaneColor
  ctx.fillRect(0, 0, width, laneHeight)

  ctx.fillStyle = theme.pianoBlackKeyLaneColor
  for (const key of keys) {
    if (key.isBlack) {
      ctx.fillRect(key.x, 0, key.width, laneHeight)
    }
  }

  // The gaps without a black key, which help to find the way between octaves
  for (const { noteNumber, x } of keys) {
    const key = noteNumber % 12
    if (key === 0 || key === 5) {
      ctx.fillStyle =
        key === 0 ? theme.editorGridColor : theme.editorSecondaryGridColor
      ctx.fillRect(Math.round(x), 0, 1, laneHeight)
    }
  }
}

const drawBeats = (
  ctx: CanvasRenderingContext2D,
  scene: VerticalScene,
  tick: number,
) => {
  const { theme, width, height, keyboardHeight, pixelsPerTick } = scene
  const hitY = height - keyboardHeight
  const beats = Beat.createInRange(scene.measures, scene.timebase, [
    tick,
    tick + hitY / pixelsPerTick,
  ])
  const showsBeats = scene.timebase * pixelsPerTick >= MIN_BEAT_HEIGHT

  ctx.font = `11px ${theme.canvasFont}`
  ctx.textAlign = "left"
  ctx.textBaseline = "bottom"

  for (const beat of beats) {
    const y = Math.round(hitY - (beat.tick - tick) * pixelsPerTick)
    if (beat.beat === 0) {
      ctx.fillStyle = theme.editorGridColor
      ctx.fillRect(0, y, width, 1)
      ctx.fillStyle = theme.secondaryTextColor
      ctx.fillText(`${beat.measure + 1}`, 6, y - 2)
    } else if (showsBeats) {
      ctx.fillStyle = theme.editorSecondaryGridColor
      ctx.fillRect(0, y, width, 1)
    }
  }
}

/** Returns the colors of the keys that are down. */
const drawNotes = (
  ctx: CanvasRenderingContext2D,
  scene: VerticalScene,
  tick: number,
): ReadonlyMap<number, string> => {
  const { height, keyboardHeight, pixelsPerTick, keys, tracks } = scene
  const hitY = height - keyboardHeight
  const endTick = tick + hitY / pixelsPerTick
  const lowest = keys[0].noteNumber
  const playingKeys = new Map<number, string>()

  // Black keys lie on top of white keys, and so do their notes
  for (const isBlack of [false, true]) {
    for (const { notes, colors } of tracks) {
      for (const note of notes) {
        if (note.tick > endTick) {
          break
        }
        const noteEnd = note.tick + note.duration
        const key = keys[note.noteNumber - lowest]
        if (noteEnd <= tick || key?.isBlack !== isBlack) {
          continue
        }
        const isPlaying = note.tick <= tick
        if (isPlaying) {
          playingKeys.set(note.noteNumber, colors.playing)
        }
        // One pixel stays free, so that repeated notes do not become one
        const noteHeight = Math.max(
          MIN_NOTE_HEIGHT,
          note.duration * pixelsPerTick - 1,
        )
        const bottom = hitY - (note.tick - tick) * pixelsPerTick
        ctx.fillStyle = isPlaying
          ? colors.playing
          : isBlack
            ? colors.blackKey
            : colors.whiteKey
        ctx.beginPath()
        ctx.roundRect(
          key.x + 1,
          bottom - noteHeight,
          Math.max(1, key.width - 2),
          noteHeight,
          Math.min(NOTE_RADIUS, noteHeight / 2, key.width / 4),
        )
        ctx.fill()
      }
    }
  }
  return playingKeys
}

const drawKeyboard = (
  ctx: CanvasRenderingContext2D,
  scene: VerticalScene,
  playingKeys: ReadonlyMap<number, string>,
) => {
  const { theme, width, height, keyboardHeight, keys } = scene
  const top = height - keyboardHeight

  ctx.fillStyle = theme.pianoKeyBlack
  ctx.fillRect(0, top, width, keyboardHeight)

  ctx.font = `10px ${theme.canvasFont}`
  ctx.textAlign = "center"
  ctx.textBaseline = "bottom"

  for (const key of keys) {
    if (key.isBlack) {
      continue
    }
    ctx.fillStyle = playingKeys.get(key.noteNumber) ?? theme.pianoKeyWhite
    ctx.beginPath()
    ctx.roundRect(
      key.x,
      top + 2,
      key.width - 1,
      keyboardHeight - 2,
      [0, 0, 3, 3],
    )
    ctx.fill()
    if (key.noteNumber % 12 === 0 && key.width >= MIN_LABELED_KEY_WIDTH) {
      ctx.fillStyle = theme.pianoKeyBlack
      ctx.fillText(
        noteNameWithOctString(key.noteNumber),
        key.x + key.width / 2,
        height - 6,
      )
    }
  }

  const blackKeyHeight = keyboardHeight * BLACK_KEY_HEIGHT
  for (const key of keys) {
    if (!key.isBlack) {
      continue
    }
    ctx.fillStyle = theme.pianoKeyBlack
    ctx.beginPath()
    ctx.roundRect(key.x, top, key.width, blackKeyHeight, [0, 0, 3, 3])
    ctx.fill()
    const color = playingKeys.get(key.noteNumber)
    if (color !== undefined) {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.roundRect(
        key.x + 1,
        top + 2,
        key.width - 2,
        blackKeyHeight - 3,
        [0, 0, 2, 2],
      )
      ctx.fill()
    }
  }
}
