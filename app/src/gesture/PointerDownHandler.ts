// Gestures start from `pointerdown`, which fires for the mouse, fingers, and
// pens alike. A finger only causes `mousedown` after a tap, never for a drag.
export type PointerDownHandler<
  Params extends unknown[] = [],
  Event = PointerEvent,
> = (e: Event, ...params: Params) => void
