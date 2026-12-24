import type { Point } from "@signal-app/geometry"

// Pointer events have fractions of a pixel, unlike mouse events. Whole pixels
// keep the edges in reach, such as the highest value at the top of a lane.

export const getClientPos = (e: {
  clientX: number
  clientY: number
}): Point => ({
  x: Math.floor(e.clientX),
  y: Math.floor(e.clientY),
})

export const getOffsetPos = (e: {
  offsetX: number
  offsetY: number
}): Point => ({
  x: Math.floor(e.offsetX),
  y: Math.floor(e.offsetY),
})
